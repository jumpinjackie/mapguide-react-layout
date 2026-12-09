import * as React from "react";
import { batch } from 'react-redux';
import { IMapView, IExternalBaseLayer, Dictionary, ReduxDispatch, ReduxStore, Bounds, GenericEvent, ActiveMapTool, DigitizerCallback, LayerProperty, Size2, RefreshMode, KC_U, ILayerManager, Coordinate2D, KC_ESCAPE, IMapViewer, IMapGuideViewerSupport, ILayerInfo, ClientKind, IMapImageExportOptions, IMapPrintCaptureOptions, ComparisonMode } from '../../api/common';
import { MouseTrackingTooltip } from '../tooltips/mouse';
import Map from "ol/Map";
import OverviewMap, { type Options as OverviewMapOptions } from 'ol/control/OverviewMap';
import DragBox from 'ol/interaction/DragBox';
import Select from 'ol/interaction/Select';
import Draw, { GeometryFunction } from 'ol/interaction/Draw';
import { SelectedFeaturesTooltip, ISelectionPopupContentOverrideProvider, SelectionPopupContentRenderer } from '../tooltips/selected-features';
import Feature from 'ol/Feature';
import Polygon from 'ol/geom/Polygon';
import Geometry from 'ol/geom/Geometry';
import type { MapOptions } from 'ol/Map';
import Attribution from 'ol/control/Attribution';
import Rotate from 'ol/control/Rotate';
import DragRotate from 'ol/interaction/DragRotate';
import DragPan from 'ol/interaction/DragPan';
import PinchRotate from 'ol/interaction/PinchRotate';
import PinchZoom from 'ol/interaction/PinchZoom';
import KeyboardPan from 'ol/interaction/KeyboardPan';
import KeyboardZoom from 'ol/interaction/KeyboardZoom';
import MouseWheelZoom from 'ol/interaction/MouseWheelZoom';
import View from 'ol/View';
import Point from 'ol/geom/Point';
import LineString from 'ol/geom/LineString';
import Circle from 'ol/geom/Circle';
import type Interaction from 'ol/interaction/Interaction';
import type Overlay from 'ol/Overlay';
import { transformExtent, ProjectionLike } from 'ol/proj';
import { LayerManager } from '../../api/layer-manager';
import Collection from 'ol/Collection';
import * as olExtent from "ol/extent";
import * as olEasing from "ol/easing";
import type MapBrowserEvent from 'ol/MapBrowserEvent';
import { tr, DEFAULT_LOCALE } from '../../api/i18n';
import type { LayerSetGroupBase } from '../../api/layer-set-group-base';
import { assertIsDefined } from '../../utils/assert';
import { info, debug } from '../../utils/logger';
import { setCurrentView, setViewRotation, mapResized, setMouseCoordinates, setBusyCount, setViewRotationEnabled, setActiveTool, mapLayerAdded, externalLayersReady, addClientSelectedFeature, clearClientSelection } from '../../actions/map';
import type { IToasterRef } from '../elements/element-context';
import { IOLFactory, OLFactory } from '../../api/ol-factory';
import type { ISubscriberProps } from '../../containers/subscriber';
import type { IInitialExternalLayer } from '../../actions/defs';
import { MapGuideMockMode } from '../mapguide-debug-context';
import LayerBase from 'ol/layer/Base';
import LayerGroup from 'ol/layer/Group';
import type { LoadFunction as TileLoadFunction } from 'ol/Tile';
import type { LoadFunction as ImageLoadFunction } from 'ol/Image';
import { IBasicPointCircleStyle, DEFAULT_POINT_CIRCLE_STYLE, IPointIconStyle, DEFAULT_POINT_ICON_STYLE, IBasicVectorLineStyle, DEFAULT_LINE_STYLE, IBasicVectorPolygonStyle, DEFAULT_POLY_STYLE, ClusterClickAction } from '../../api/ol-style-contracts';
import { isClusteredFeature, getClusterSubFeatures } from '../../api/ol-style-helpers';
import type { OLStyleMapSet } from '../../api/ol-style-map-set';
import { QueryMapFeaturesResponse } from '../../api/contracts/query';
import { Client } from '../../api/client';
import { useReduxDispatch } from "./context";
import { ClientSelectionFeature } from "../../api/contracts/common";
import type { OLFeature, OLLayer } from "../../api/ol-types";
import { supportsTouch } from "../../utils/browser-support";
import { getRenderPixel } from 'ol/render';
import { SvgIconName } from "../icon-names";

function isValidView(view: IMapView) {
    if (view.resolution) {
        return !isNaN(view.x)
            && !isNaN(view.y)
            && !isNaN(view.scale)
            && !isNaN(view.resolution);
    } else {
        return !isNaN(view.x)
            && !isNaN(view.y)
            && !isNaN(view.scale);
    }
}

export function inflateBoundsByMeters(thisProj: ProjectionLike, extent: Bounds, meters: number) {
    // We need to inflate this bbox by a known unit of measure (meters), so re-project this extent to a meter's based coordinate system (EPSG:3857)
    const webmBounds = transformExtent(extent, thisProj, "EPSG:3857");
    // Inflate the box by specified amount
    const webmBounds2 = olExtent.buffer(webmBounds, meters);
    // Re-project this extent back to the original projection
    const inflatedBounds = transformExtent(webmBounds2, "EPSG:3857", thisProj) as Bounds;
    return inflatedBounds;
}

export function recursiveFindLayer(layers: Collection<LayerBase>, predicate: (layer: LayerBase) => boolean): LayerBase | undefined {
    for (let i = 0; i < layers.getLength(); i++) {
        const layer = layers.item(i);
        if (layer instanceof LayerGroup) {
            const match = recursiveFindLayer(layer.getLayers(), predicate);
            if (match) {
                return match;
            }
        } else {
            if (predicate(layer)) {
                return layer;
            }
        }
    }
    return undefined;
}

export function isMiddleMouseDownEvent(e: MouseEvent): boolean {
    return (e && (e.which == 2 || e.button == 4));
}

export function useViewerSideEffects(context: IMapProviderContext,
    appSettings: Dictionary<string>,
    isReady: boolean,
    mapName: string | undefined,
    layers: ILayerInfo[] | undefined,
    initialExternalLayers: IInitialExternalLayer[] | undefined,
    agentUri: string | undefined = undefined,
    agentKind: ClientKind | undefined = undefined,
    selection: QueryMapFeaturesResponse | null = null) {
    const dispatch = useReduxDispatch();
    // Side-effect to pre-load external layers. Should only happen once per map name
    React.useEffect(() => {
        if (isReady) {
            if (mapName && !layers) {
                debug(`React.useEffect - Change of initial external layers for [${mapName}] (change should only happen once per mapName!)`);
                if (initialExternalLayers && initialExternalLayers.length > 0) {
                    debug(`React.useEffect - First-time loading of external layers for [${mapName}]`);
                    const layerManager = context.getLayerManager(mapName) as LayerManager;
                    for (const extLayer of initialExternalLayers) {
                        const added = layerManager.addExternalLayer(extLayer, true, appSettings);
                        if (added) {
                            dispatch(mapLayerAdded(mapName, added));
                        }
                    }
                } else {
                    //Even if no initial external layers were loaded, the layers state still needs to be set
                    //otherwise components that depend on this state (eg. External Layer Manager) will assume
                    //this is still not ready yet
                    debug(`React.useEffect - Signal that external layers are ready for [${mapName}]`);
                    dispatch(externalLayersReady(mapName));
                }
            }
        }
    }, [context, mapName, initialExternalLayers, layers, isReady]);
    // Side-effect to apply the current external layer list
    React.useEffect(() => {
        debug(`React.useEffect - Change of external layers`);
        if (context.isReady() && layers) {
            const layerManager = context.getLayerManager(mapName);
            layerManager.apply(layers);
        }
    }, [context, mapName, layers]);
    // Side-effect to set the viewer "instance" once the MapViewerBase component has been mounted.
    // Should only happen once.
    React.useEffect(() => {
        debug(`React.useEffect - Change of context and/or agent URI/kind`);
        const browserWindow: any = window;
        browserWindow.getViewer = browserWindow.getViewer || (() => context);
        if (agentUri && agentKind) {
            browserWindow.getClient = browserWindow.getClient || (() => new Client(agentUri, agentKind));
        }
        debug(`React.useEffect - Attached runtime viewer instance and installed browser global APIs`);
    }, [context, agentUri, agentKind]);
    // Side-effect to imperatively refresh the map upon selection change
    React.useEffect(() => {
        debug(`React.useEffect - Change of selection`);
        context.refreshMap(RefreshMode.SelectionOnly);
    }, [context, selection]);
}

export interface IViewerComponent {
    /**
     * @since 0.14.8
     */
    isShiftKeyDown: () => boolean;
    isContextMenuOpen: () => boolean;
    setDigitizingType: (digitizingType: string | undefined) => void;
    onDispatch: ReduxDispatch;
    onHideContextMenu: () => void;
    addImageLoading(): void;
    addImageLoaded(): void;
    addSubscribers(props: ISubscriberProps[]): string[];
    removeSubscribers(names: string[]): boolean;
    getSubscribers(): string[];
    selectCanDragPan(): boolean;
}

export interface IMapProviderState {
    activeTool: ActiveMapTool;
    view: IMapView | undefined;
    viewRotation: number;
    viewRotationEnabled: boolean;
    mapName: string | undefined;
    busyWorkers: number;
    locale: string;
    externalBaseLayers: IExternalBaseLayer[] | undefined;
    cancelDigitizationKey: number;
    undoLastPointKey: number;
    overviewMapElementSelector?: () => HTMLElement | null;
    initialExternalLayers: IInitialExternalLayer[];
}

export interface IMapProviderStateExtras {
    isReady: boolean;
    bgColor?: string;
    layers: ILayerInfo[] | undefined;
}

/**
 * Minimal interface for the Redux store, used by the map provider to read application
 * state on demand (e.g. for lazily initialising secondary map layer sets for swipe mode).
 *
 * @since 0.15
 */
export interface IReduxStoreRef extends ReduxStore {
    dispatch: ReduxDispatch;
}

/**
 * Defines a mapping provider
 * 
 * @since 0.14
 */
export interface IMapProviderContext extends IMapViewer, ISelectionPopupContentOverrideProvider {
    isReady(): boolean;
    getProviderName(): string;
    isDigitizing(): boolean;
    getActiveTool(): ActiveMapTool;
    isMouseOverTooltip(): boolean;
    incrementBusyWorker(): void;
    decrementBusyWorker(): void;
    attachToComponent(el: HTMLElement, comp: IViewerComponent): void;
    detachFromComponent(): void;
    setToasterRef(ref: React.RefObject<IToasterRef>): void;
    setProviderState(nextState: IMapProviderState): void;
    onKeyDown(e: GenericEvent): void;
    hideAllPopups(): void;
    getHookFunction(): () => IMapProviderState & IMapProviderStateExtras;
    addCustomSelectionPopupRenderer(mapName: string | undefined, layerName: string | undefined, renderer: SelectionPopupContentRenderer): void;
    /**
     * Injects a reference to the Redux store so that the provider can lazily initialise
     * secondary map layer sets on demand (e.g. for the map swipe feature).
     *
     * @param {IReduxStoreRef | undefined} store
     * @since 0.15
     */
    setReduxStore(store: IReduxStoreRef | undefined): void;
    /**
     * Returns the underlying OpenLayers View object, or undefined if the viewer is not yet ready.
     * This can be used to share the view with a secondary map for swipe/compare functionality.
     *
     * @returns {(View | undefined)}
     * @since 0.15
     */
    getOLView(): View | undefined;
    /**
     * Activates the map swipe mode for the secondary map. When active, the secondary map's
     * layers are rendered alongside the primary map's layers with a clip effect at the
     * specified position.
     *
     * @param {string} secondaryMapName The name of the secondary map to show
     * @param {number} position The swipe position as a percentage (0-100)
     * @returns {boolean} true if swipe mode was successfully activated
     * @since 0.15
     */
    activateMapComparisonSwipe(secondaryMapName: string, position: number): boolean;
    /**
     * Deactivates the map swipe mode, removing the secondary map layers.
     *
     * @since 0.15
     */
    activateMapComparisonSpy(secondaryMapName: string, radius: number): boolean;
    /**
     * Deactivates the current map comparison mode, removing any secondary map layers.
     *
     * @since 0.15
     */
    deactivateMapComparison(): void;
    /**
     * Updates the swipe position when swipe mode is active.
     *
     * @param {number} position The swipe position as a percentage (0-100)
     * @since 0.15
     */
    updateComparisonSwipePosition(position: number): void;
    /**
     * Re-activates swipe mode with the current stored secondary map name and position,
     * refreshing the clip event handlers for all current layers (including any newly added ones).
     * No-op if swipe mode is not active.
     *
     * @since 0.15
     */
    updateSpyCursor(pixel: [number, number] | undefined): void;
    updateSpyCursorRadius(radius: number): void;
    refreshMapComparison(): void;
    /**
     * Transfers a custom layer from the primary (active) map's layer set group to the
     * secondary map's layer set group in swipe mode. The layer remains on the OL map
     * but is re-registered with right-side clip handlers instead of left-side.
     * No-op if swipe mode is not active or the layer is not found.
     *
     * @param layerName The name of the layer to transfer
     * @since 0.15
     */
    transferLayerToComparisonSecondary(layerName: string): void;
    activateMapSwipe(secondaryMapName: string, position: number): boolean;
    deactivateMapSwipe(): void;
    updateSwipePosition(position: number): void;
    refreshSwipeClips(): void;
    transferLayerToSwipeSecondary(layerName: string): void;
}

export type WmsQueryAugmentation = (getFeatureInfoUrl: string) => string | Promise<Response>;

export abstract class BaseMapProviderContext<TState extends IMapProviderState, TLayerSetGroup extends LayerSetGroupBase> implements IMapProviderContext {
    private _toasterRef: React.RefObject<IToasterRef> | undefined;
    private _baseTileSourceLoaders: Dictionary<Dictionary<TileLoadFunction>>;
    private _tileSourceLoaders: Dictionary<Dictionary<TileLoadFunction>>;
    private _imageSourceLoaders: Dictionary<Dictionary<ImageLoadFunction>>;
    private _wmsQueryAugmentations: Dictionary<Dictionary<WmsQueryAugmentation>>;
    private _globalCustomSelectionPopupRenderer: SelectionPopupContentRenderer | undefined;
    private _customSelectionPopupRenderers: Dictionary<Dictionary<SelectionPopupContentRenderer>>;
    protected _state: TState;
    /**
     * Indicates if touch events are supported.
     */
    protected _supportsTouch: boolean;
    /**
     * The internal OpenLayers map instance
     *
     * @private
     * @type {Map}
     */
    protected _map: Map | undefined;
    protected _ovMap: OverviewMap | undefined;

    protected _layerSetGroups: Dictionary<TLayerSetGroup>;
    protected _mouseTooltip: MouseTrackingTooltip | undefined;
    protected _selectTooltip: SelectedFeaturesTooltip | undefined;

    protected _comp: IViewerComponent | undefined;
    protected _zoomSelectBox: DragBox | undefined;

    protected _busyWorkers: number;
    protected _triggerZoomRequestOnMoveEnd: boolean;
    protected _select: Select | undefined;
    protected _activeDrawInteraction: Draw | null;

    // Swipe mode state
    private _swipeSecondaryTopLayers: LayerBase[] = [];
    private _swipePrimaryClipLayers: LayerBase[] = [];
    private _swipeSecondaryClipLayers: LayerBase[] = [];
    private _swipePreRenderHandlers: WeakMap<LayerBase, (e: any) => void> = new WeakMap();
    private _swipePostRenderHandlers: WeakMap<LayerBase, (e: any) => void> = new WeakMap();
    private _swipePosition: number = 50;
    private _comparisonMode: ComparisonMode = "none";
    private _spyCursorPixel: [number, number] | undefined = undefined;
    private _spyCursorRadius: number = 75;
    /** The secondary map name when swipe is active; used to route click events to the correct map. */
    private _swipeSecondaryMapName: string | undefined = undefined;
    // Redux store reference, set by MapContextProvider so swipe can lazily init secondary layer sets
    protected _reduxStore: IReduxStoreRef | undefined;

    constructor(private olFactory: OLFactory = new OLFactory()) {
        this._busyWorkers = 0;
        this._layerSetGroups = {};
        this._tileSourceLoaders = {};
        this._imageSourceLoaders = {};
        this._wmsQueryAugmentations = {};
        this._triggerZoomRequestOnMoveEnd = true;
        this._supportsTouch = supportsTouch();
        const baseInitialState: IMapProviderState = {
            activeTool: ActiveMapTool.None,
            view: undefined,
            viewRotation: 0,
            viewRotationEnabled: true,
            locale: DEFAULT_LOCALE,
            cancelDigitizationKey: KC_ESCAPE,
            undoLastPointKey: KC_U,
            busyWorkers: 0,
            mapName: undefined,
            externalBaseLayers: undefined,
            initialExternalLayers: []
        };
        this._state = {
            ...baseInitialState,
            ...this.getInitialProviderState()
        } as TState;
    }

    /**
     * Exports an image of the current map view
     *
     * @param {IMapImageExportOptions} options
     * @since 0.14
     */
    public exportImage(options: IMapImageExportOptions): void {
        if (this._map) {
            const map = this._map;
            map.once('rendercomplete', function () {
                const mapCanvas = document.createElement('canvas');
                if (options.size) {
                    const [w, h] = options.size;
                    mapCanvas.width = w;
                    mapCanvas.height = h;
                } else {
                    const size = map.getSize();
                    if (size) {
                        mapCanvas.width = size[0];
                        mapCanvas.height = size[1];
                    }
                }
                const mapContext = mapCanvas.getContext('2d');
                if (mapContext) {
                    const canvasSelector = '.ol-layer canvas, .external-vector-layer canvas';
                    Array.prototype.forEach.call(document.querySelectorAll(canvasSelector), function (canvas: HTMLCanvasElement) {
                        if (canvas.width > 0) {
                            const parentNode = canvas.parentNode;
                            const opacity = (parentNode as any)?.style?.opacity ?? "";
                            mapContext.globalAlpha = opacity === '' ? 1 : Number(opacity);
                            const transform = canvas.style.transform;
                            // Get the transform parameters from the style's transform matrix
                            const matrix = transform.match(/^matrix\(([^\(]*)\)$/)?.[1]?.split(',')?.map(Number);
                            if (matrix) {
                                // Apply the transform to the export map context
                                CanvasRenderingContext2D.prototype.setTransform.apply(mapContext, matrix);
                                mapContext.drawImage(canvas, 0, 0);
                            }
                        }
                    });
                    options.callback(mapCanvas.toDataURL(options.exportMimeType));
                }
            });
            map.renderSync();
        }
    }
    /**
     * Captures the map at the specified print dimensions and DPI by temporarily resizing
     * the map and adjusting the view resolution. If a fitExtent is provided, the view is
     * also re-centered on that extent with the given scale and rotation before capture,
     * then restored afterward.
     *
     * @param {IMapPrintCaptureOptions} options
     * @since 0.15
     */
    public captureMapPrintImage(options: IMapPrintCaptureOptions): void {
        if (this._map) {
            const map = this._map;
            // Compute target pixel dimensions from paper size and DPI
            // Formula: pixels = (mm * dpi) / 25.4
            const targetWidth = Math.round((options.paperWidthMm * options.dpi) / 25.4);
            const targetHeight = Math.round((options.paperHeightMm * options.dpi) / 25.4);
            const originalSize = map.getSize();
            const originalView = map.getView();
            const originalCenter = originalView.getCenter();
            const originalResolution = originalView.getResolution();
            if (!originalSize || originalResolution == null || !originalCenter) {
                return;
            }
            // If rotation is requested, create a temporary View with enableRotation
            // set to true so the rotation can actually be applied. The current View
            // may have enableRotation=false (set when QuickPlot advanced mode toggles
            // on), which silently ignores setRotation() calls.
            let view = originalView;
            let tempView: View | undefined;
            if (options.rotation != null) {
                tempView = new View({
                    enableRotation: true,
                    center: originalCenter,
                    resolution: originalResolution,
                    rotation: (options.rotation * Math.PI) / 180,
                    projection: originalView.getProjection(),
                    resolutions: originalView.getResolutions(),
                    minResolution: originalView.getMinResolution(),
                    maxResolution: originalView.getMaxResolution(),
                    maxZoom: originalView.getMaxZoom(),
                    minZoom: originalView.getMinZoom(),
                    zoom: originalView.getZoom()
                });
                map.setView(tempView);
                view = tempView;
            }
            // If an extent is specified, fit the view to it before capturing
            let fittedResolution = view.getResolution() ?? originalResolution;
            if (options.fitExtent) {
                const [minX, minY, maxX, maxY] = options.fitExtent;
                const centerX = (minX + maxX) / 2;
                const centerY = (minY + maxY) / 2;
                view.setCenter([centerX, centerY]);
                if (options.scale != null) {
                    fittedResolution = this.scaleToResolution(options.scale);
                    view.setResolution(fittedResolution);
                }
            }
            // Set print size and adjust resolution to maintain the visible extent
            const printSize: [number, number] = [targetWidth, targetHeight];
            map.setSize(printSize);
            const scaling = Math.min(targetWidth / originalSize[0], targetHeight / originalSize[1]);
            view.setResolution(fittedResolution / scaling);
            // Register the rendercomplete listener AFTER all view changes,
            // then force a synchronous render that includes everything
            map.once('rendercomplete', () => {
                const mapCanvas = document.createElement('canvas');
                mapCanvas.width = targetWidth;
                mapCanvas.height = targetHeight;
                const mapContext = mapCanvas.getContext('2d');
                if (mapContext) {
                    // Fill background with the map's background color if provided.
                    // ARGB format: parse the RGB portion (last 6 chars) and ignore alpha.
                    if (options.backgroundColor) {
                        const hex = options.backgroundColor.length >= 7
                            ? `#${options.backgroundColor.slice(-6)}`
                            : `#${options.backgroundColor}`;
                        mapContext.fillStyle = hex;
                        mapContext.fillRect(0, 0, targetWidth, targetHeight);
                    }
                    const canvasSelector = '.ol-layer canvas, .external-vector-layer canvas';
                    Array.prototype.forEach.call(document.querySelectorAll(canvasSelector), function (canvas: HTMLCanvasElement) {
                        if (canvas.width > 0) {
                            const parentNode = canvas.parentNode;
                            const opacity = (parentNode as any)?.style?.opacity ?? "";
                            mapContext.globalAlpha = opacity === '' ? 1 : Number(opacity);
                            const transform = canvas.style.transform;
                            const matrix = transform.match(/^matrix\(([^\(]*)\)$/)?.[1]?.split(',')?.map(Number);
                            if (matrix) {
                                CanvasRenderingContext2D.prototype.setTransform.apply(mapContext, matrix);
                                mapContext.drawImage(canvas, 0, 0);
                            }
                        }
                    });
                    // Reset global alpha for the final composited output
                    mapContext.globalAlpha = 1;
                    mapContext.setTransform(1, 0, 0, 1, 0, 0);
                    options.callback(mapCanvas.toDataURL('image/jpeg'));
                }
                // Restore original map size and view
                map.setSize(originalSize);
                if (tempView) {
                    map.setView(originalView);
                }
            });
            // Trigger a synchronous render now that all view changes are applied
            map.renderSync();
        }
    }

    /**
     * Adds a custom tile load function for a given base image tile layer.
     * 
     * NOTE: Unlike other load function registrations this must be done before the viewer is mounted. New load functions added at runtime will not be recognized
     * @param mapName
     * @param layerName The base layer this function should apply for
     * @param func The custom tile load function
     * @since 0.14
     */
    addBaseTileLoadFunction(mapName: string, layerName: string, func: TileLoadFunction) {
        if (!this._baseTileSourceLoaders) {
            this._baseTileSourceLoaders = {};
        }
        if (!this._baseTileSourceLoaders[mapName]) {
            this._baseTileSourceLoaders[mapName] = {};
        }
        this._baseTileSourceLoaders[mapName][layerName] = func;
    }

    /**
     * Adds a custom tile load function for a given overlay image tile layer
     * @param mapName
     * @param layerName The layer this function should apply for
     * @param func The custom tile load function
     * @since 0.14
     */
    addTileLoadFunction(mapName: string, layerName: string, func: TileLoadFunction) {
        if (!this._tileSourceLoaders) {
            this._tileSourceLoaders = {};
        }
        if (!this._tileSourceLoaders[mapName]) {
            this._tileSourceLoaders[mapName] = {};
        }
        this._tileSourceLoaders[mapName][layerName] = func;
    }

    /**
     * Adds a custom image load function for a given overlay image layer
     * @param mapName
     * @param layerName The layer this function should apply for
     * @param func The custom tile load function
     * @since 0.14
     */
    addImageLoadFunction(mapName: string, layerName: string, func: ImageLoadFunction) {
        if (!this._imageSourceLoaders) {
            this._imageSourceLoaders = {};
        }
        if (!this._imageSourceLoaders[mapName]) {
            this._imageSourceLoaders[mapName] = {};
        }
        this._imageSourceLoaders[mapName][layerName] = func;
    }

    /**
     * Adds a WMS query augmentation for the given WMS overlay layer
     * @param mapName
     * @param layerName The layer this function should apply for
     * @param func The WMS query augmentation
     * @since 0.14
     */
    addWmsQueryAugmentation(mapName: string, layerName: string, func: WmsQueryAugmentation) {
        if (!this._wmsQueryAugmentations) {
            this._wmsQueryAugmentations = {};
        }
        if (!this._wmsQueryAugmentations[mapName]) {
            this._wmsQueryAugmentations[mapName] = {};
        }
        this._wmsQueryAugmentations[mapName][layerName] = func;
    }

    public addCustomSelectionPopupRenderer(mapName: string | undefined, layerName: string | undefined, renderer: SelectionPopupContentRenderer) {
        if (mapName && layerName) {
            if (!this._customSelectionPopupRenderers) {
                this._customSelectionPopupRenderers = {};
            }
            if (!this._customSelectionPopupRenderers[mapName]) {
                this._customSelectionPopupRenderers[mapName] = {};
            }
            this._customSelectionPopupRenderers[mapName][layerName] = renderer;
        } else {
            this._globalCustomSelectionPopupRenderer = renderer;
        }
    }

    public getSelectionPopupRenderer(layerName: string): SelectionPopupContentRenderer | undefined {
        if (!this._customSelectionPopupRenderers) {
            this._customSelectionPopupRenderers = {};
        }
        const { mapName } = this._state;
        if (mapName) {
            if (!this._customSelectionPopupRenderers[mapName]) {
                this._customSelectionPopupRenderers[mapName] = {};
            }
            const r = this._customSelectionPopupRenderers[mapName][layerName];
            if (r) {
                return r;
            }
        }

        if (this._globalCustomSelectionPopupRenderer) {
            return this._globalCustomSelectionPopupRenderer;
        }

        return undefined;
    }

    /**
     * @virtual
     */
    public hideAllPopups() {
        this._mouseTooltip?.clear();
        this._selectTooltip?.hide();
    }

    public isReady(): boolean { return !!(this._map && this._comp); }

    /**
     * Stores a reference to the Redux store, injected by MapContextProvider.
     * Used by subclasses (e.g. GenericMapProviderContext) to lazily initialize
     * secondary map layer sets on demand (e.g. for the map swipe feature).
     *
     * @since 0.15
     */
    public setReduxStore(store: IReduxStoreRef | undefined): void {
        this._reduxStore = store;
    }

    /**
     * @since 0.15
     */
    public getOLView(): View | undefined {
        return this._map?.getView();
    }

    /**
     * Recursively collects leaf (non-group) OL layers from a LayerBase tree.
     * LayerGroup prerender/postrender canvas clip does not propagate to children in OL,
     * so we must attach clip handlers to the individual leaf layers.
     */
    private getLeafLayersForClip(layer: LayerBase): LayerBase[] {
        if (layer instanceof LayerGroup) {
            const result: LayerBase[] = [];
            for (const child of layer.getLayers().getArray()) {
                result.push(...this.getLeafLayersForClip(child));
            }
            return result;
        }
        return [layer];
    }

    private attachClipHandler(layer: LayerBase, makeClipPath: (event: any, ctx: CanvasRenderingContext2D, size: number[]) => void): void {
        const preRenderHandler = (event: any) => {
            const ctx = event.context as CanvasRenderingContext2D;
            if (!ctx || !this._map) return;
            const size = this._map.getSize();
            if (!size) return;
            makeClipPath(event, ctx, size);
        };
        const postRenderHandler = (event: any) => {
            const ctx = event.context as CanvasRenderingContext2D;
            if (ctx) ctx.restore();
        };
        layer.on('prerender' as any, preRenderHandler);
        layer.on('postrender' as any, postRenderHandler);
        this._swipePreRenderHandlers.set(layer, preRenderHandler);
        this._swipePostRenderHandlers.set(layer, postRenderHandler);
    }

    private addSecondaryComparisonLayers(secondaryMapName: string, makeClipPath: (event: any, ctx: CanvasRenderingContext2D, size: number[]) => void): boolean {
        if (!this._map) {
            return false;
        }
        const secondaryLayerSet = this.getLayerSetGroup(secondaryMapName);
        if (!secondaryLayerSet) {
            this.deactivateMapComparison();
            return false;
        }
        for (const topLayer of secondaryLayerSet.getSwipeableLayers()) {
            this._map.removeLayer(topLayer);
            this._map.addLayer(topLayer);
            this._swipeSecondaryTopLayers.push(topLayer);
            for (const leaf of this.getLeafLayersForClip(topLayer)) {
                this.attachClipHandler(leaf, makeClipPath);
                this._swipeSecondaryClipLayers.push(leaf);
            }
        }
        return true;
    }

    /**
     * @since 0.15
     */
    public activateMapComparisonSwipe(secondaryMapName: string, position: number): boolean {
        if (!this._map) {
            return false;
        }
        // Guard: cannot swipe a map against itself — this would clip both sides with
        // the same layer set, producing a blank (all-white) view.
        if (secondaryMapName === this._state.mapName) {
            return false;
        }
        // First deactivate any existing swipe
        this.deactivateMapComparison();
        this._comparisonMode = "swipe";
        this._swipePosition = position;
        this._swipeSecondaryMapName = secondaryMapName;

        // === Primary map layers: clip to LEFT side ===
        const primaryLayerSet = this.getLayerSetGroup(this._state.mapName);
        if (primaryLayerSet) {
            for (const topLayer of primaryLayerSet.getSwipeableLayers()) {
                for (const leaf of this.getLeafLayersForClip(topLayer)) {
                    this.attachClipHandler(leaf, (event, ctx, size) => {
                        const width = this.getSwipeWidth(size[0]);
                        const tl = getRenderPixel(event, [0, 0]);
                        const tr = getRenderPixel(event, [width, 0]);
                        const bl = getRenderPixel(event, [0, size[1]]);
                        const br = getRenderPixel(event, [width, size[1]]);
                        ctx.save();
                        ctx.beginPath();
                        ctx.moveTo(tl[0], tl[1]);
                        ctx.lineTo(tr[0], tr[1]);
                        ctx.lineTo(br[0], br[1]);
                        ctx.lineTo(bl[0], bl[1]);
                        ctx.closePath();
                        ctx.clip();
                    });
                    this._swipePrimaryClipLayers.push(leaf);
                }
            }
        }

        // === Secondary map layers: clip to RIGHT side ===
        const added = this.addSecondaryComparisonLayers(secondaryMapName, (event, ctx, size) => {
            const width = this.getSwipeWidth(size[0]);
            const tl = getRenderPixel(event, [width, 0]);
            const tr = getRenderPixel(event, [size[0], 0]);
            const bl = getRenderPixel(event, [width, size[1]]);
            const br = getRenderPixel(event, size);
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(tl[0], tl[1]);
            ctx.lineTo(bl[0], bl[1]);
            ctx.lineTo(br[0], br[1]);
            ctx.lineTo(tr[0], tr[1]);
            ctx.closePath();
            ctx.clip();
        });
        if (!added) {
            return false;
        }
        // Secondary swipe layers are re-added on top; re-promote active helper overlays so
        // hover highlight and selection overlays remain visible on both swipe sides.
        primaryLayerSet?.ensureHelperLayersOnTop(this._map);
        this._map.render();
        return true;
    }

    public activateMapComparisonSpy(secondaryMapName: string, radius: number): boolean {
        if (!this._map) {
            return false;
        }
        if (secondaryMapName === this._state.mapName) {
            return false;
        }
        this.deactivateMapComparison();
        this._comparisonMode = "spy";
        this._swipeSecondaryMapName = secondaryMapName;
        this._spyCursorRadius = radius;

        const primaryLayerSet = this.getLayerSetGroup(this._state.mapName);
        const added = this.addSecondaryComparisonLayers(secondaryMapName, (event, ctx) => {
            ctx.save();
            ctx.beginPath();
            if (this._spyCursorPixel) {
                const center = getRenderPixel(event, this._spyCursorPixel);
                const offset = getRenderPixel(event, [this._spyCursorPixel[0] + this._spyCursorRadius, this._spyCursorPixel[1]]);
                const canvasRadius = Math.sqrt(
                    Math.pow(offset[0] - center[0], 2) + Math.pow(offset[1] - center[1], 2)
                );
                ctx.arc(center[0], center[1], canvasRadius, 0, 2 * Math.PI);
            }
            ctx.clip();
        });
        if (!added) {
            return false;
        }

        primaryLayerSet?.ensureHelperLayersOnTop(this._map);
        this._map.render();
        return true;
    }

    private getSwipeWidth(mapWidth: number): number {
        return mapWidth * (this._swipePosition / 100);
    }

    /**
     * Returns the effective map name for handling a mouse event at the given pixel X
     * coordinate. When swipe mode is active and the pixel is to the right of the swipe
     * divider, returns the secondary map name; otherwise returns the active map name.
     *
     * @since 0.15
     */
    protected getEffectiveMapNameAtPixel(pixelX: number): string | undefined {
        if (this._comparisonMode === "spy") {
            return this._state.mapName;
        }
        if (this._swipeSecondaryMapName && this._map) {
            const mapSize = this._map.getSize();
            if (mapSize && pixelX > this.getSwipeWidth(mapSize[0])) {
                return this._swipeSecondaryMapName;
            }
        }
        return this._state.mapName;
    }
    /**
     * @since 0.15
     */
    public deactivateMapComparison(): void {
        if (!this._map) return;
        const allClipLayers = [...this._swipePrimaryClipLayers, ...this._swipeSecondaryClipLayers];
        for (const layer of allClipLayers) {
            const preHandler = this._swipePreRenderHandlers.get(layer);
            const postHandler = this._swipePostRenderHandlers.get(layer);
            if (preHandler) {
                layer.un('prerender' as any, preHandler);
            }
            if (postHandler) {
                layer.un('postrender' as any, postHandler);
            }
        }
        for (const topLayer of this._swipeSecondaryTopLayers) {
            this._map.removeLayer(topLayer);
        }
        this._swipePrimaryClipLayers = [];
        this._swipeSecondaryClipLayers = [];
        this._swipeSecondaryTopLayers = [];
        this._swipePreRenderHandlers = new WeakMap();
        this._swipePostRenderHandlers = new WeakMap();
        this._swipeSecondaryMapName = undefined;
        this._comparisonMode = "none";
        this._spyCursorPixel = undefined;
        this._map.render();
    }

    /**
     * @since 0.15
     */
    public updateComparisonSwipePosition(position: number): void {
        this._swipePosition = position;
        this._map?.render();
    }

    /**
     * @since 0.15
     */
    public updateSpyCursor(pixel: [number, number] | undefined): void {
        this._spyCursorPixel = pixel;
        this._map?.render();
    }

    public updateSpyCursorRadius(radius: number): void {
        this._spyCursorRadius = radius;
        this._map?.render();
    }

    public refreshMapComparison(): void {
        if (this._swipeSecondaryMapName) {
            if (this._comparisonMode === "swipe") {
                this.activateMapComparisonSwipe(this._swipeSecondaryMapName, this._swipePosition);
            } else if (this._comparisonMode === "spy") {
                this.activateMapComparisonSpy(this._swipeSecondaryMapName, this._spyCursorRadius);
            }
        }
    }

    /**
     * @since 0.15
     */
    public transferLayerToComparisonSecondary(layerName: string): void {
        if (!this._map || !this._swipeSecondaryMapName) return;
        const primaryLayerSet = this.getLayerSetGroup(this._state.mapName);
        const secondaryLayerSet = this.getLayerSetGroup(this._swipeSecondaryMapName);
        if (!primaryLayerSet || !secondaryLayerSet) return;
        // Peek at the OL layer to capture its current index before removing from tracking
        const olLayer = primaryLayerSet.getLayer(layerName);
        if (!olLayer) return;
        const order = this._map.getLayers().getArray().indexOf(olLayer);
        // Remove from primary's layer set group (tracking only; layer stays on OL map)
        primaryLayerSet.transferLayerOut(layerName);
        // Register in secondary's layer set group with the captured OL layer index
        secondaryLayerSet.transferLayerIn(layerName, olLayer, order >= 0 ? order : this._map.getLayers().getLength());
        // Re-activate to set up the correct comparison clip for this layer
        this.refreshMapComparison();
    }

    public activateMapSwipe(secondaryMapName: string, position: number): boolean {
        return this.activateMapComparisonSwipe(secondaryMapName, position);
    }

    public deactivateMapSwipe(): void {
        this.deactivateMapComparison();
    }

    public updateSwipePosition(position: number): void {
        this.updateComparisonSwipePosition(position);
    }

    public refreshSwipeClips(): void {
        this.refreshMapComparison();
    }

    public transferLayerToSwipeSecondary(layerName: string): void {
        this.transferLayerToComparisonSecondary(layerName);
    }

    //#region IMapViewer
    /**
     * @virtual
     * @returns {(IMapGuideViewerSupport | undefined)}
     *
     */
    mapguideSupport(): IMapGuideViewerSupport | undefined {
        return undefined;
    }
    setActiveTool(tool: ActiveMapTool): void {
        this._comp?.onDispatch(setActiveTool(tool));
    }
    getOLFactory(): IOLFactory {
        return this.olFactory;
    }
    getMapName(): string {
        return this._state.mapName!;
    }
    setViewRotation(rotation: number): void {
        this._comp?.onDispatch(setViewRotation(rotation));
    }
    getViewRotation(): number {
        return this._state.viewRotation;
    }
    isViewRotationEnabled(): boolean {
        return this._state.viewRotationEnabled;
    }
    setViewRotationEnabled(enabled: boolean): void {
        this._comp?.onDispatch(setViewRotationEnabled(enabled));
    }
    toastSuccess(iconName: SvgIconName, message: string | React.JSX.Element): string | undefined {
        return this._toasterRef?.current?.show({ icon: iconName, message: message, variant: "success" });
    }
    toastWarning(iconName: SvgIconName, message: string | React.JSX.Element): string | undefined {
        return this._toasterRef?.current?.show({ icon: iconName, message: message, variant: "warning" });
    }
    toastError(iconName: SvgIconName, message: string | React.JSX.Element): string | undefined {
        return this._toasterRef?.current?.show({ icon: iconName, message: message, variant: "danger" });
    }
    toastPrimary(iconName: SvgIconName, message: string | React.JSX.Element): string | undefined {
        return this._toasterRef?.current?.show({ icon: iconName, message: message, variant: "primary" });
    }
    dismissToast(key: string): void {
        this._toasterRef?.current?.dismiss(key);
    }
    addImageLoading(): void {
        this._comp?.addImageLoading();
    }
    addImageLoaded(): void {
        this._comp?.addImageLoaded();
    }
    addSubscribers(props: ISubscriberProps[]): string[] {
        return this._comp?.addSubscribers(props) ?? [];
    }
    removeSubscribers(names: string[]): boolean {
        return this._comp?.removeSubscribers(names) ?? false;
    }
    getSubscribers(): string[] {
        return this._comp?.getSubscribers() ?? [];
    }
    dispatch(action: any): void {
        this._comp?.onDispatch(action);
    }
    getDefaultPointCircleStyle(): IBasicPointCircleStyle {
        return { ...DEFAULT_POINT_CIRCLE_STYLE };
    }
    getDefaultPointIconStyle(): IPointIconStyle {
        return { ...DEFAULT_POINT_ICON_STYLE };
    }
    getDefaultLineStyle(): IBasicVectorLineStyle {
        return { ...DEFAULT_LINE_STYLE };
    }
    getDefaultPolygonStyle(): IBasicVectorPolygonStyle {
        return { ...DEFAULT_POLY_STYLE };
    }
    //#endregion

    public abstract getHookFunction(): () => IMapProviderState & IMapProviderStateExtras;
    protected getBaseTileSourceLoaders(mapName: string): Dictionary<TileLoadFunction> {
        return this._baseTileSourceLoaders?.[mapName] ?? {};
    }
    protected getTileSourceLoaders(mapName: string): Dictionary<TileLoadFunction> {
        return this._tileSourceLoaders?.[mapName] ?? {};
    }
    protected getImageSourceLoaders(mapName: string): Dictionary<ImageLoadFunction> {
        return this._imageSourceLoaders?.[mapName] ?? {};
    }

    protected abstract getInitialProviderState(): Omit<TState, keyof IMapProviderState>;
    //#region IMapViewerContextCallback
    protected getMockMode(): MapGuideMockMode | undefined { return undefined; }
    protected addFeatureToHighlight(feat: OLFeature | undefined, bAppend: boolean): void {
        if (this._state.mapName) {
            // Features have to belong to layer in order to be visible and have the highlight style, 
            // so in addition to adding this new feature to the OL select observable collection, we 
            // need to also add the feature to a scratch vector layer dedicated for this purpose
            const layerSet = this.getLayerSetGroup(this._state.mapName);
            if (layerSet) {
                const sf = this._select?.getFeatures();
                if (sf) {
                    if (!bAppend) {
                        sf.clear();
                    }

                    if (feat) {
                        sf.push(feat);
                    }
                }
            }
        }
    }
    //#endregion

    //#region Map Context
    protected getScaleForExtent(bounds: Bounds): number {
        assertIsDefined(this._map);
        assertIsDefined(this._state.mapName);
        const activeLayerSet = this.getLayerSetGroup(this._state.mapName);
        assertIsDefined(activeLayerSet);
        const size = this._map.getSize();
        assertIsDefined(size);
        const mcsW = olExtent.getWidth(bounds);
        const mcsH = olExtent.getHeight(bounds);
        const devW = size[0];
        const devH = size[1];
        const metersPerPixel = 0.0254 / activeLayerSet.getDpi();
        const metersPerUnit = activeLayerSet.getMetersPerUnit();
        //Scale calculation code from AJAX viewer
        let mapScale: number;
        if (devH * mcsW > devW * mcsH)
            mapScale = mcsW * metersPerUnit / (devW * metersPerPixel); // width-limited
        else
            mapScale = mcsH * metersPerUnit / (devH * metersPerPixel); // height-limited
        return mapScale;
    }
    public getViewForExtent(extent: Bounds): IMapView {
        assertIsDefined(this._map);

        let scale, center;
        // If this is a zero-width/height extent, we need to "inflate" it to something small
        // so that we do not enter an infinite loop due to attempting to get a x/y/scale from
        // a zero-width/height extent.
        //
        // This generally happens if we want to zoom to the bounds of a selected point
        if (olExtent.getWidth(extent) == 0 || olExtent.getHeight(extent) == 0) {
            const thisProj = this.getProjection();
            // Inflate the box by 20 meters
            const inflatedBounds = inflateBoundsByMeters(thisProj, extent, 20);
            // Now we can safely extract the scale/center
            scale = this.getScaleForExtent(inflatedBounds);
            center = olExtent.getCenter(inflatedBounds);
        } else {
            scale = this.getScaleForExtent(extent);
            center = olExtent.getCenter(extent);
        }

        return {
            x: center[0],
            y: center[1],
            scale: scale,
            resolution: this._map.getView().getResolution()
        };
    }
    protected onZoomSelectBox(e: GenericEvent) {
        if (this._comp) {
            const extent = this._zoomSelectBox?.getGeometry();
            if (!extent) {
                return;
            }
            switch (this._state.activeTool) {
                case ActiveMapTool.Zoom:
                    {
                        const ext: any = extent.getExtent();
                        this._comp.onDispatch(setCurrentView(this.getViewForExtent(ext)));
                    }
                    break;
                case ActiveMapTool.Select:
                    {
                        this.selectFeaturesByExtent(extent);
                    }
                    break;
            }
        }
    }
    /**
     * @virtual
     * @protected
     * @param {GenericEvent} e
     * @returns
     *
     */
    protected onMouseMove(e: GenericEvent) {
        if (this._comp) {
            this.handleMouseTooltipMouseMove(e);
            if (!this.isComparisonInteractionSuppressed()) {
                this.handleHighlightHover(e);
            } else if (this._highlightedFeature && this._state.mapName) {
                this.getLayerSetGroup(this._state.mapName)?.removeHighlightedFeature(this._highlightedFeature);
                this._highlightedFeature = undefined;
                this._highlightedLayer = undefined;
            }
            if (this._comp.isContextMenuOpen()) {
                return;
            }
            if (this._state.mapName) {
                this._comp.onDispatch(setMouseCoordinates(this._state.mapName, e.coord));
            }
        }
    }
    public incrementBusyWorker() {
        this._busyWorkers++;
        this._comp?.onDispatch(setBusyCount(this._busyWorkers));
    }
    public decrementBusyWorker() {
        this._busyWorkers--;
        this._comp?.onDispatch(setBusyCount(this._busyWorkers));
    }
    protected applyView(layerSet: LayerSetGroupBase, vw: IMapView) {
        this._triggerZoomRequestOnMoveEnd = false;
        layerSet.getView().setCenter([vw.x, vw.y]);
        //Don't use this.scaleToResolution() as that uses this.props to determine
        //applicable layer set, but we already have that here
        const res = layerSet.scaleToResolution(vw.scale);
        layerSet.getView().setResolution(res);
        this._triggerZoomRequestOnMoveEnd = true;
    }
    protected removeActiveDrawInteraction() {
        if (this._activeDrawInteraction && this._map && this._comp) {
            this._map.removeInteraction(this._activeDrawInteraction);
            this._activeDrawInteraction = null;
            this._comp.setDigitizingType(undefined);
        }
    }

    public getActiveTool(): ActiveMapTool { return this._state.activeTool; }

    public cancelDigitization(): void {
        if (this.isDigitizing()) {
            this.removeActiveDrawInteraction();
            this.clearMouseTooltip();
            //this._mouseTooltip.clear();
        }
    }
    private onBeginDigitization = (callback: (cancelled: boolean) => void) => {
        this._comp?.onDispatch(setActiveTool(ActiveMapTool.None));
        //Could be a small timing issue here, but the active tool should generally
        //be "None" before the user clicks their first digitizing vertex/point
        callback(false);
    };
    protected pushDrawInteraction<T extends Geometry>(digitizingType: string, draw: Draw, handler: DigitizerCallback<T>, prompt?: string): void {
        assertIsDefined(this._comp);
        this.onBeginDigitization(cancel => {
            if (!cancel) {
                assertIsDefined(this._map);
                assertIsDefined(this._comp);
                this.removeActiveDrawInteraction();
                //this._mouseTooltip.clear();
                this.clearMouseTooltip();
                if (prompt) {
                    //this._mouseTooltip.setText(prompt);
                    this.setMouseTooltip(prompt);
                }
                this._activeDrawInteraction = draw;
                this._activeDrawInteraction.once("drawend", (e: GenericEvent) => {
                    const drawnFeature: OLFeature = e.feature;
                    const geom: T = drawnFeature.getGeometry() as T;
                    this.cancelDigitization();
                    handler(geom);
                })
                this._map.addInteraction(this._activeDrawInteraction);
                this._comp.setDigitizingType(digitizingType);
            }
        });
    }
    /**
     * @virtual
     * @protected
     * @param {Polygon} geom
     *
     */
    protected selectFeaturesByExtent(geom: Polygon) { }

    protected zoomByDelta(delta: number) {
        assertIsDefined(this._map);
        const view = this._map.getView();
        if (!view) {
            return;
        }
        const currentZoom = view.getZoom();
        if (currentZoom !== undefined) {
            const newZoom = view.getConstrainedZoom(currentZoom + delta);
            if (view.getAnimating()) {
                view.cancelAnimations();
            }
            view.animate({
                zoom: newZoom,
                duration: 250,
                easing: olEasing.easeOut
            });
        }
    }
    protected ensureAndGetLayerSetGroup(nextState: TState) {
        assertIsDefined(nextState.mapName);
        let layerSet = this._layerSetGroups[nextState.mapName];
        if (!layerSet) {
            layerSet = this.initLayerSet(nextState);
            this._layerSetGroups[nextState.mapName] = layerSet;
        }
        return layerSet;
    }
    //public getLayerSet(name: string, bCreate: boolean = false, props?: IMapViewerContextProps): MgLayerSet {
    public getLayerSetGroup(name: string | undefined): TLayerSetGroup | undefined {
        let layerSet: TLayerSetGroup | undefined;
        if (name) {
            layerSet = this._layerSetGroups[name];
            /*
            if (!layerSet && props && bCreate) {
                layerSet = this.initLayerSet(props);
                this._layerSets[props.map.Name] = layerSet;
                this._activeMapName = props.map.Name;
            }
            */
        }
        return layerSet;
    }
    /**
     * @virtual
     * @readonly
     *
     */
    public isMouseOverTooltip() { return this._selectTooltip?.isMouseOver ?? false; }
    protected clearMouseTooltip(): void {
        this._mouseTooltip?.clear();
    }
    protected setMouseTooltip(text: string) {
        this._mouseTooltip?.setText(text);
    }
    protected handleMouseTooltipMouseMove(e: GenericEvent) {
        this._mouseTooltip?.onMouseMove?.(e);
    }
    protected isSpyComparisonActive() {
        return this._comparisonMode === "spy";
    }
    protected isComparisonInteractionSuppressed() {
        return this.isSpyComparisonActive();
    }
    private _highlightedFeature: OLFeature | undefined;
    private _highlightedLayer: OLLayer | undefined;
    private isLayerHoverable(layer: OLLayer) {
        return !(layer?.get(LayerProperty.IS_HOVER_HIGHLIGHT) == true)
            && !(layer?.get(LayerProperty.IS_WMS_SELECTION_OVERLAY) == true)
            && !(layer?.get(LayerProperty.IS_HEATMAP) == true)
            && !(layer?.get(LayerProperty.IS_MEASURE) == true)
            && !(layer?.get(LayerProperty.DISABLE_HOVER) == true);
    }
    protected handleHighlightHover(e: GenericEvent) {
        if (this.isComparisonInteractionSuppressed()) {
            return;
        }
        if (e.dragging) {
            return;
        }
        if (this._state.busyWorkers > 0) {
            //console.log("Skip highlight hover due to busyWorkers > 0");
            return;
        }
        if (this._state.mapName && this._map) {
            const activeLayerSet = this.getLayerSetGroup(this._state.mapName);
            if (!activeLayerSet) {
                return;
            }
            const pixel = this._map.getEventPixel(e.originalEvent);
            if (pixel) {
                const effectiveMapName = this.getEffectiveMapNameAtPixel(pixel[0]);
                const effectiveLayerSet = this.getLayerSetGroup(effectiveMapName);
                if (!effectiveLayerSet) {
                    return;
                }
                const featureToLayerMap = [] as [OLFeature, OLLayer][];
                this._map.forEachFeatureAtPixel(pixel, (feature, layer) => {
                    if (this.isLayerHoverable(layer) && layer?.get(LayerProperty.IS_SELECTABLE) == true && feature instanceof Feature) {
                        if (!this._swipeSecondaryMapName || effectiveLayerSet.ownsSwipeableLayer(layer as any)) {
                            featureToLayerMap.push([feature, layer]);
                        }
                    }
                }, {
                    hitTolerance: 4
                });
                const feature = featureToLayerMap.length ? featureToLayerMap[0][0] : undefined;
                const layer = featureToLayerMap.length ? featureToLayerMap[0][1] : undefined;

                //const featuresAtPixel = this._map?.getFeaturesAtPixel(pixel);
                //const feature = featuresAtPixel?.length ? featuresAtPixel[0] : undefined;
                if (feature != this._highlightedFeature) {
                    if (this._highlightedFeature) {
                        activeLayerSet.removeHighlightedFeature(this._highlightedFeature);
                    }
                    if (feature) {
                        // In swipe mode only the active map's hover highlight layer is attached,
                        // so render all hover highlights through that overlay even for secondary hits.
                        activeLayerSet.addHighlightedFeature(feature);
                    }
                    this._highlightedFeature = feature;
                    this._highlightedLayer = layer;
                }
            }
        }
    }
    protected hideSelectedVectorFeaturesTooltip() {
        this._selectTooltip?.hide();
    }
    protected showSelectedVectorFeatures(features: Collection<OLFeature>, pixel: [number, number], featureToLayerMap: [OLFeature, OLLayer][], locale?: string) {
        this._selectTooltip?.showSelectedVectorFeatures(features, pixel, featureToLayerMap, locale);
    }
    protected async queryWmsFeatures(mapName: string | undefined, coord: Coordinate2D, bAppendMode: boolean) {
        if (this.isComparisonInteractionSuppressed()) {
            return false;
        }
        if (mapName && this._map) {
            const activeLayerSet = this.getLayerSetGroup(mapName);
            const layerMgr = this.getLayerManager(mapName);
            const res = this._map.getView().getResolution();
            if (res && this._selectTooltip) {
                return await this._selectTooltip.queryWmsFeatures(activeLayerSet, layerMgr, coord, res, bAppendMode, {
                    getLocale: () => this._state.locale,
                    addClientSelectedFeature: (feat, layer) => this.addClientSelectedFeature(feat, layer, mapName),
                    addFeatureToHighlight: (feat, bAppend) => this.addFeatureToHighlight(feat, bAppend),
                    getWmsRequestAugmentations: () => this._wmsQueryAugmentations[mapName] ?? {}
                });
            }
        }
        return false;
    }
    /**
     * @virtual
     * @protected
     * @param {GenericEvent} e
     *
     */
    protected onImageError(e: GenericEvent) { }

    private addClientSelectedFeature(f: OLFeature, l: LayerBase, mapNameOverride?: string) {
        if (this._select)
            this._select.getFeatures().push(f);
        const effectiveMapName = mapNameOverride ?? this._state.mapName;
        if (effectiveMapName) {
            const features = f.get("features");
            let theFeature: OLFeature;
            //Are we clustered?
            if (Array.isArray(features)) {
                // Only proceeed with dispatch if single item array
                if (features.length == 1) {
                    theFeature = features[0];
                } else {
                    return;
                }
            } else {
                theFeature = f;
            }
            const p = { ...theFeature.getProperties() };
            delete p[theFeature.getGeometryName()];
            const feat: ClientSelectionFeature = {
                bounds: theFeature.getGeometry()?.getExtent() as Bounds,
                properties: p
            };
            this.dispatch(addClientSelectedFeature(effectiveMapName, l.get(LayerProperty.LAYER_NAME), feat));
        }
    }

    private clearClientSelectedFeatures(mapNameOverride?: string) {
        if (this._select)
            this._select.getFeatures().clear();
        const effectiveMapName = mapNameOverride ?? this._state.mapName;
        if (effectiveMapName) {
            this.dispatch(clearClientSelection(effectiveMapName));
        }
    }

    protected onMapClick(e: MapBrowserEvent<any>) {
        if (!this._comp || !this._map) {
            return;
        }

        if (this._comp.isContextMenuOpen()) {
            // We're going on the assumption that due to element placement
            // if this event is fired, it meant that the user clicked outside
            // the context menu, otherwise the context menu itself would've handled
            // the event
            this._comp.onHideContextMenu?.();
        }
        if (this.isDigitizing()) {
            return;
        }

        if (this.isComparisonInteractionSuppressed()) {
            this.hideSelectedVectorFeaturesTooltip();
            return;
        }

        // When comparison swipe is active, determine which map owns the click position.
        // Clicks to the right of the swipe divider belong to the secondary map.
        const effectiveMapName = this.getEffectiveMapNameAtPixel(e.pixel[0]);

        //TODO: Our selected feature tooltip only shows properties of a single feature
        //and displays upon said feature being selected. As a result, although we can
        //(and should) allow for multiple features to be selected, we need to figure
        //out the proper UI for such a case before we enable multiple selection.
        const bAppendMode = false;
        let usedHoverFallback = false;
        const clearSelectionForCurrentClick = () => {
            if (this._swipeSecondaryMapName && this._state.mapName) {
                this.clearClientSelectedFeatures(this._state.mapName);
                this.clearClientSelectedFeatures(this._swipeSecondaryMapName);
            } else {
                this.clearClientSelectedFeatures(effectiveMapName);
            }
        };

        const featureToLayerMap = [] as [OLFeature, OLLayer][];
        if ((this._state.activeTool == ActiveMapTool.Select) && this._select) {
            // When swipe is active, only consider features from the layer set that owns the
            // click pixel. Without this filter, secondary map layers (which are on top in the OL
            // layer stack) would be found first by forEachFeatureAtPixel even when clicking on the
            // primary side, because OL hit detection does not respect canvas clip regions.
            const effectiveLayerSet = this._swipeSecondaryMapName
                ? this.getLayerSetGroup(effectiveMapName)
                : undefined;
            this._map.forEachFeatureAtPixel(e.pixel, (feature, layer) => {
                if (featureToLayerMap.length == 0) { //See TODO above
                    if (layer.get(LayerProperty.IS_SELECTABLE) == true && feature instanceof Feature) {
                        if (!effectiveLayerSet || effectiveLayerSet.ownsSwipeableLayer(layer as any)) {
                            featureToLayerMap.push([feature, layer]);
                        }
                    }
                }
            }, {
                hitTolerance: 4
            });
            // Fallback: if the current click does not resolve a selectable feature at pixel,
            // but we do have a valid hovered feature/layer, treat it as the clicked target.
            if (featureToLayerMap.length == 0 && this._highlightedFeature && this._highlightedLayer) {
                if (this._highlightedLayer.get(LayerProperty.IS_SELECTABLE) == true) {
                    if (!effectiveLayerSet || effectiveLayerSet.ownsSwipeableLayer(this._highlightedLayer as any)) {
                        featureToLayerMap.push([this._highlightedFeature, this._highlightedLayer]);
                        usedHoverFallback = true;
                    }
                }
            }
            if (this._select && featureToLayerMap.length == 1) {
                const [f, l] = featureToLayerMap[0];
                if (isClusteredFeature(f) && getClusterSubFeatures(f).length > 1 && (l.get(LayerProperty.VECTOR_STYLE) as OLStyleMapSet)?.getClusterClickAction() == ClusterClickAction.ZoomToClusterExtents) {
                    const zoomBounds = getClusterSubFeatures(f).reduce((bounds, currentFeatures) => {
                        const g = currentFeatures.getGeometry();
                        if (g) {
                            return olExtent.extend(bounds, g.getExtent());
                        } else {
                            return bounds;
                        }
                    }, olExtent.createEmpty()) as Bounds;

                    // Inflate the bounds by 20 meters so that the new view has some "breathing space" and you don't see points
                    // of the cluster on the edge of the view
                    const inflatedBounds = inflateBoundsByMeters(this.getProjection(), zoomBounds, 20);
                    this.zoomToExtent(inflatedBounds);
                } else {
                    if (!bAppendMode) {
                        // Keep clear/add in one React batch so subscribers never observe
                        // an intermediate empty selection state for this click.
                        batch(() => {
                            clearSelectionForCurrentClick();
                            this.addClientSelectedFeature(f, l, effectiveMapName);
                        });
                    } else {
                        this.addClientSelectedFeature(f, l, effectiveMapName);
                    }
                }
            }
        }
        // We'll only fall through the normal map selection query route if no 
        // vector features were selected as part of this click
        const px = e.pixel as [number, number];
        // Only invoke the provider map click (e.g. MapGuide QUERYMAPFEATURES) for the
        // primary map. When swipe is active and the user clicks on the secondary side,
        // calling onProviderMapClick would incorrectly send a query for the primary map
        // using coordinates from the secondary side, producing a spurious selection.
        const isClickOnPrimary = !this._swipeSecondaryMapName || effectiveMapName === this._state.mapName;
        if (featureToLayerMap.length == 0) {
            this.hideSelectedVectorFeaturesTooltip();
            if (this._state.activeTool == ActiveMapTool.Select) {
                if (!bAppendMode) {
                    clearSelectionForCurrentClick();
                }
                this.queryWmsFeatures(effectiveMapName, e.coordinate as Coordinate2D, bAppendMode).then(madeSelection => {
                    if (!madeSelection) {
                        if (isClickOnPrimary) {
                            this.onProviderMapClick(px);
                        }
                    } else {
                        console.log("Made WMS selection. Skipping provider click event");
                    }
                })
            } else {
                if (isClickOnPrimary) {
                    this.onProviderMapClick(px);
                }
            }
        } else {
            if (this._select) {
                if (!bAppendMode) {
                    const activeLayerSet = this.getLayerSetGroup(effectiveMapName);
                    activeLayerSet?.clearWmsSelectionOverlay();
                }
                const clickedFeatures = new Collection<OLFeature>();
                for (const [feat] of featureToLayerMap) {
                    clickedFeatures.push(feat);
                }
                this.showSelectedVectorFeatures(clickedFeatures, px, featureToLayerMap, this._state.locale);
                // If this selection came from hover fallback (pixel miss), also trigger provider
                // click handling so provider-backed selection highlight can still refresh.
                if (usedHoverFallback && this._state.activeTool == ActiveMapTool.Select && isClickOnPrimary) {
                    this.onProviderMapClick(px);
                }
            }
        }
    }
    protected abstract onProviderMapClick(px: [number, number]): void;
    protected abstract initLayerSet(nextState: TState): TLayerSetGroup;
    public abstract getProviderName(): string;

    protected initContext(layerSet: TLayerSetGroup, locale?: string, overviewMapElementSelector?: () => (HTMLElement | null)) {
        if (this._map) {
            const overviewMapOpts: OverviewMapOptions = {
                className: 'ol-overviewmap ol-custom-overviewmap',
                layers: layerSet.getLayersForOverviewMap(),
                view: new View({
                    projection: layerSet.getProjection()
                }),
                tipLabel: tr("OL_OVERVIEWMAP_TIP", locale),
                collapseLabel: String.fromCharCode(187), //'\u00BB',
                label: String.fromCharCode(171) //'\u00AB'
            };

            if (overviewMapElementSelector) {
                const el = overviewMapElementSelector();
                if (el) {
                    overviewMapOpts.target = el;
                    overviewMapOpts.collapsed = false;
                    overviewMapOpts.collapsible = false;
                }
            }
            this._ovMap = new OverviewMap(overviewMapOpts);
            this._map.addControl(this._ovMap);
            this.onBeforeAttachingLayerSetGroup(layerSet);
            layerSet.attach(this._map, this._ovMap, false);
        }
    }
    //#endregion

    /**
     * @virtual
     * @protected
     * @param {TLayerSetGroup} layerSetGroup
     *
     */
    protected onBeforeAttachingLayerSetGroup(layerSetGroup: TLayerSetGroup): void { }
    public setToasterRef(ref: React.RefObject<IToasterRef>) {
        this._toasterRef = ref;
    }
    public abstract setProviderState(nextState: TState): void;

    public onKeyDown(e: GenericEvent) {
        const cancelKey = this._state.cancelDigitizationKey ?? KC_ESCAPE;
        const undoKey = this._state.undoLastPointKey ?? KC_U;
        if (e.keyCode == cancelKey) {
            this.cancelDigitization();
        } else if (e.keyCode == undoKey && this._activeDrawInteraction) {
            this._activeDrawInteraction.removeLastPoint();
        }
    }

    public isDigitizing(): boolean {
        if (!this._map)
            return false;
        const activeDraw = this._map.getInteractions().getArray().filter(inter => inter instanceof Draw)[0];
        return activeDraw != null;
    }

    public detachFromComponent(): void {
        this._comp = undefined;
        this._select?.dispose();
        this._select = undefined;

        if (this._boundZoomSelectBox) {
            this._zoomSelectBox?.un("boxend", this._boundZoomSelectBox as any);
            this._boundZoomSelectBox = undefined;
        }
        if (this._boundClick) {
            this._map?.un("click", this._boundClick as any);
            this._boundClick = undefined;
        }
        if (this._boundMouseMove) {
            this._map?.un("pointermove", this._boundMouseMove as any);
            this._boundMouseMove = undefined;
        }
        if (this._boundResize) {
            this._map?.un("change:size", this._boundResize as any);
            this._boundResize = undefined;
        }
        if (this._boundMoveEnd) {
            this._map?.un("moveend", this._boundMoveEnd as any);
            this._boundMoveEnd = undefined;
        }

        this._zoomSelectBox?.dispose();
        this._zoomSelectBox = undefined;
        this._activeDrawInteraction?.dispose();
        this._activeDrawInteraction = null;
        this._selectTooltip?.dispose();
        this._selectTooltip = undefined;
        this._mouseTooltip?.dispose()
        this._mouseTooltip = undefined;
        this._map?.setTarget(undefined);
        this._ovMap?.setMap(undefined as any); //HACK: Typings workaround
        this._map = undefined;
        this._ovMap = undefined;
        debug(`Map provider context detached from component and reset to initial state`);
    }

    private onMoveEnd(e: GenericEvent) {
        //HACK:
        //
        //What we're hoping here is that when the view has been broadcasted back up
        //and flowed back in through new view props, that the resulting zoom/pan
        //operation in componentDidUpdate() is effectively a no-op as the intended
        //zoom/pan location has already been reached by this event right here
        //
        //If we look at this through Redux DevTools, we see 2 entries for Map/SET_VIEW
        //for the initial view (un-desirable), but we still only get one map image request
        //for the initial view (good!). Everything is fine after that.
        if (this._triggerZoomRequestOnMoveEnd) {
            const cv = this.getCurrentView();
            if (isValidView(cv)) {
                this._comp?.onDispatch(setCurrentView(cv));
            } else {
                console.warn("Attempt to set invalid view",cv);
            }
        } else {
            info("Triggering zoom request on moveend suppresseed");
        }
        if (e.frameState.viewState.rotation != this._state.viewRotation) {
            this._comp?.onDispatch(setViewRotation(e.frameState.viewState.rotation));
        }
    }

    private _boundZoomSelectBox: Function | undefined;
    private _boundMouseMove: Function | undefined;
    private _boundResize: Function | undefined;
    private _boundClick: Function | undefined;
    private _boundMoveEnd: Function | undefined;

    /**
     * @virtual
     * @param {HTMLElement} el
     * @param {IViewerComponent} comp
     *
     */
    public attachToComponent(el: HTMLElement, comp: IViewerComponent): void {
        this._comp = comp;
        this._select = new Select({
            condition: (e) => false,
            layers: (layer) => layer.get(LayerProperty.IS_SELECTABLE) == true || layer.get(LayerProperty.IS_SCRATCH) == true
        });
        this._zoomSelectBox = new DragBox({
            condition: (e) => {
                // DragBox needs to be suppressed if the select tool can drag pan
                if (this._state.activeTool == ActiveMapTool.Select && this._comp?.selectCanDragPan() === true) {
                    return false;
                }
                const startingMiddleMouseDrag = e.type == "pointerdown" && isMiddleMouseDownEvent((e as any).originalEvent);
                return !this.isDigitizing() && !startingMiddleMouseDrag && (this._state.activeTool === ActiveMapTool.Select || this._state.activeTool === ActiveMapTool.Zoom)
            }
        });
        this._boundZoomSelectBox = this.onZoomSelectBox.bind(this);
        this._boundMouseMove = this.onMouseMove.bind(this);
        this._boundResize = this.onResize.bind(this);
        this._boundClick = this.onMapClick.bind(this);
        this._boundMoveEnd = this.onMoveEnd.bind(this);

        this._zoomSelectBox.on("boxend", this._boundZoomSelectBox as any);
        const mapOptions: MapOptions = {
            target: el as any,
            //layers: layers,
            //view: view,
            controls: [
                new Attribution({
                    tipLabel: tr("OL_ATTRIBUTION_TIP", this._state.locale)
                }),
                new Rotate({
                    tipLabel: tr("OL_RESET_ROTATION_TIP", this._state.locale)
                })
            ],
            interactions: [
                this._select,
                new DragRotate(),
                new DragPan({
                    condition: (e) => {
                        // We'll allow for select tool to pan if instructed from above
                        if (this._state.activeTool == ActiveMapTool.Select && this._comp?.selectCanDragPan() === true) {
                            return true;
                        }
                        const startingMiddleMouseDrag = e.type == "pointerdown" && isMiddleMouseDownEvent((e as any).originalEvent);
                        const enabled = (startingMiddleMouseDrag || this._supportsTouch || this._state.activeTool === ActiveMapTool.Pan);
                        //console.log(e);
                        //console.log(`Allow Pan - ${enabled} (middle mouse: ${startingMiddleMouseDrag})`);
                        return enabled;
                    }
                }),
                new PinchRotate(),
                new PinchZoom(),
                new KeyboardPan(),
                new KeyboardZoom(),
                new MouseWheelZoom(),
                this._zoomSelectBox
            ]
        };
        this._map = new Map(mapOptions);
        // OpenLayers sets both overlay containers to inline z-index: 0 in its Map
        // constructor, which causes popup overlays to render underneath our swipe
        // control. Raise those containers after map creation so popups can sit above
        // the swipe divider/handle.
        const viewport = this._map.getViewport();
        viewport?.querySelector<HTMLElement>('.ol-overlaycontainer')?.style.setProperty('z-index', '20');
        viewport?.querySelector<HTMLElement>('.ol-overlaycontainer-stopevent')?.style.setProperty('z-index', '20');
        const activeLayerSet = this.ensureAndGetLayerSetGroup(this._state);
        this.initContext(activeLayerSet, this._state.locale, this._state.overviewMapElementSelector);
        this._mouseTooltip = new MouseTrackingTooltip(this._map, this._comp.isContextMenuOpen);
        this._selectTooltip = new SelectedFeaturesTooltip(this._map, this);
        this._map.on("pointermove", this._boundMouseMove as any);
        this._map.on("change:size", this._boundResize as any);
        this._map.on("click", this._boundClick as any);
        this._map.on("moveend", this._boundMoveEnd as any);

        if (this._state.view) {
            const { x, y, scale } = this._state.view;
            this.zoomToView(x, y, scale);
        } else {
            const extents = activeLayerSet.getExtent();
            this._map.getView().fit(extents);
        }
        this.onResize(this._map.getSize());
    }
    private onResize = (e: GenericEvent) => {
        if (this._map) {
            const size = this._map.getSize();
            if (size) {
                const [w, h] = size;
                this._comp?.onDispatch(mapResized(w, h));
            }
        }
    }
    public scaleToResolution(scale: number): number {
        assertIsDefined(this._state.mapName);
        const activeLayerSet = this.getLayerSetGroup(this._state.mapName);
        assertIsDefined(activeLayerSet);
        return activeLayerSet.scaleToResolution(scale);
    }

    public resolutionToScale(resolution: number): number {
        assertIsDefined(this._state.mapName);
        const activeLayerSet = this.getLayerSetGroup(this._state.mapName);
        assertIsDefined(activeLayerSet);
        return activeLayerSet.resolutionToScale(resolution);
    }

    public getCurrentView(): IMapView {
        assertIsDefined(this._map);
        const ov = this._map.getView();
        const center = ov.getCenter();
        const resolution = ov.getResolution();
        const scale = this.resolutionToScale(resolution!);
        return {
            x: center![0],
            y: center![1],
            scale: scale,
            resolution: resolution
        };
    }
    public getCurrentExtent(): Bounds {
        assertIsDefined(this._map);
        return this._map.getView().calculateExtent(this._map.getSize()) as Bounds;
    }
    public getSize(): Size2 {
        assertIsDefined(this._map);
        return this._map.getSize() as Size2;
    }
    public zoomToView(x: number, y: number, scale: number): void {
        if (this._map) {
            const view = this._map.getView();
            view.setCenter([x, y]);
            view.setResolution(this.scaleToResolution(scale));
        }
    }
    /**
     * @virtual
     * @param {RefreshMode} [mode=RefreshMode.LayersOnly | RefreshMode.SelectionOnly]
     *
     */
    public refreshMap(mode: RefreshMode = RefreshMode.LayersOnly | RefreshMode.SelectionOnly): void { }
    public getMetersPerUnit(): number {
        assertIsDefined(this._state.mapName);
        const activeLayerSet = this.getLayerSetGroup(this._state.mapName);
        assertIsDefined(activeLayerSet);
        return activeLayerSet.getMetersPerUnit();
    }
    public initialView(): void {
        assertIsDefined(this._comp);
        assertIsDefined(this._state.mapName);
        const activeLayerSet = this.getLayerSetGroup(this._state.mapName);
        assertIsDefined(activeLayerSet);
        this._comp.onDispatch(setCurrentView(this.getViewForExtent(activeLayerSet.getExtent())));
    }

    public zoomDelta(delta: number): void {
        //TODO: To conform to redux uni-directional data flow, this should
        //broadcast the new desired view back up and flow it back through to this
        //component as new props
        this.zoomByDelta(delta);
    }
    public zoomToExtent(extent: Bounds): void {
        this._comp?.onDispatch(setCurrentView(this.getViewForExtent(extent)));
    }
    public digitizePoint(handler: DigitizerCallback<Point>, prompt?: string): void {
        assertIsDefined(this._comp);
        const draw = new Draw({
            type: "Point"
        });
        this.pushDrawInteraction("Point", draw, handler, prompt || tr("DIGITIZE_POINT_PROMPT", this._state.locale));
    }
    public digitizeLine(handler: DigitizerCallback<LineString>, prompt?: string): void {
        assertIsDefined(this._comp);
        const draw = new Draw({
            type: "LineString",
            minPoints: 2,
            maxPoints: 2
        });
        this.pushDrawInteraction("Line", draw, handler, prompt || tr("DIGITIZE_LINE_PROMPT", this._state.locale));
    }
    public digitizeLineString(handler: DigitizerCallback<LineString>, prompt?: string): void {
        assertIsDefined(this._comp);
        const draw = new Draw({
            type: "LineString",
            minPoints: 2
        });
        this.pushDrawInteraction("LineString", draw, handler, prompt || tr("DIGITIZE_LINESTRING_PROMPT", this._state.locale, {
            key: String.fromCharCode(this._state.undoLastPointKey ?? KC_U) //Pray that a sane (printable) key was bound
        }));
    }
    public digitizeCircle(handler: DigitizerCallback<Circle>, prompt?: string): void {
        assertIsDefined(this._comp);
        const draw = new Draw({
            type: "Circle"
        });
        this.pushDrawInteraction("Circle", draw, handler, prompt || tr("DIGITIZE_CIRCLE_PROMPT", this._state.locale));
    }
    public digitizeRectangle(handler: DigitizerCallback<Polygon>, prompt?: string): void {
        assertIsDefined(this._comp);
        const geomFunc: GeometryFunction = (coordinates, geometry) => {
            if (!geometry) {
                geometry = new Polygon([]);
            }
            const start: any = coordinates[0];
            const end: any = coordinates[1];
            (geometry as any).setCoordinates([
                [start, [start[0], end[1]], end, [end[0], start[1]], start]
            ]);
            return geometry;
        };
        const draw = new Draw({
            type: "LineString",
            maxPoints: 2,
            geometryFunction: geomFunc
        });
        this.pushDrawInteraction("Rectangle", draw, handler, prompt || tr("DIGITIZE_RECT_PROMPT", this._state.locale));
    }
    public digitizePolygon(handler: DigitizerCallback<Polygon>, prompt?: string): void {
        assertIsDefined(this._comp);
        const draw = new Draw({
            type: "Polygon"
        });
        this.pushDrawInteraction("Polygon", draw, handler, prompt || tr("DIGITIZE_POLYGON_PROMPT", this._state.locale, {
            key: String.fromCharCode(this._state.undoLastPointKey ?? KC_U) //Pray that a sane (printable) key was bound
        }));
    }

    public addInteraction<T extends Interaction>(interaction: T): T {
        assertIsDefined(this._map);
        this._map.addInteraction(interaction);
        return interaction;
    }
    public removeInteraction<T extends Interaction>(interaction: T): void {
        this._map?.removeInteraction(interaction);
    }
    public addOverlay(overlay: Overlay): void {
        this._map?.addOverlay(overlay);
    }
    public removeOverlay(overlay: Overlay): void {
        this._map?.removeOverlay(overlay);
    }
    public getProjection(): ProjectionLike {
        assertIsDefined(this._map);
        return this._map.getView().getProjection();
    }
    public addHandler(eventName: string, handler: Function) {
        this._map?.on(eventName as any, handler as any);
    }
    public removeHandler(eventName: string, handler: Function) {
        this._map?.un(eventName as any, handler as any);
    }
    public updateSize() {
        this._map?.updateSize();
    }
    protected getLayerManagerForLayerSet(layerSet: TLayerSetGroup) {
        assertIsDefined(this._map);
        return new LayerManager(this._map, layerSet);
    }
    public getLayerManager(mapName?: string): ILayerManager {
        assertIsDefined(this._map);
        assertIsDefined(this._state.mapName);
        // If a specific (non-active) map name is provided and it has an initialised layer set,
        // return a layer manager backed by that layer set. This is used in swipe mode so that
        // layers can be added directly to the secondary map without going through the primary
        // layer manager and causing a "layer name already exists" collision.
        if (mapName && mapName !== this._state.mapName) {
            const namedLayerSet = this.getLayerSetGroup(mapName);
            if (namedLayerSet) {
                return this.getLayerManagerForLayerSet(namedLayerSet);
            }
        }
        const layerSet = this.ensureAndGetLayerSetGroup(this._state);
        return this.getLayerManagerForLayerSet(layerSet);
    }
    public screenToMapUnits(x: number, y: number): [number, number] {
        let bAllowOutsideWindow = false;
        const [mapDevW, mapDevH] = this.getSize();
        const [extX1, extY1, extX2, extY2] = this.getCurrentExtent();
        if (!bAllowOutsideWindow) {
            if (x > mapDevW - 1) x = mapDevW - 1;
            else if (x < 0) x = 0;

            if (y > mapDevH - 1) y = mapDevH - 1;
            else if (y < 0) y = 0;
        }
        x = extX1 + (extX2 - extX1) * (x / mapDevW);
        y = extY1 - (extY1 - extY2) * (y / mapDevH);
        return [x, y];
    }
    public getSelectedFeatures() {
        return this._select?.getFeatures();
    }
    public getPointSelectionBox(point: Coordinate2D, ptBuffer: number): Bounds {
        assertIsDefined(this._map);
        const pt1 = this._map.getCoordinateFromPixel([point[0] - ptBuffer, point[1] - ptBuffer]);
        const pt2 = this._map.getCoordinateFromPixel([point[0] + ptBuffer, point[1] + ptBuffer]);
        const minX = Math.min(pt1[0], pt2[0]);
        const minY = Math.min(pt1[1], pt2[1]);
        const maxX = Math.max(pt1[0], pt2[0]);
        const maxY = Math.min(pt1[1], pt2[1]);
        return [minX, minY, maxX, maxY];
    }
    public getResolution(): number | undefined {
        assertIsDefined(this._map)
        return this._map.getView().getResolution();
    }
    public updateOverviewMapElement(overviewMapElementSelector: () => (HTMLElement | null)) {
        if (this._ovMap) {
            const el = overviewMapElementSelector();
            if (el) {
                this._ovMap.setCollapsed(false);
                this._ovMap.setCollapsible(false);
                this._ovMap.setTarget(el);
            } else {
                this._ovMap.setCollapsed(true);
                this._ovMap.setCollapsible(true);
                this._ovMap.setTarget(null as any);
            }
        }
    }
}