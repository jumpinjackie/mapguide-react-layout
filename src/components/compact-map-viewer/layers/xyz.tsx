import { useOLMap } from '../context';
import OLTileLayer from 'ol/layer/Tile';
import OLXYZSource from 'ol/source/XYZ';
import type { LoadFunction as TileLoadFunction } from 'ol/Tile';
import React from 'react';
import type { CommonLayerProps } from './contracts';
import { useMapMessage } from '../messages';
import { useLayerState } from './common';
import { Breadcrumb } from '../breadcrumb';

/**
 * XYZ layer component properties
 *
 * @since 0.15
 */
export type XYZLayerProps = CommonLayerProps & {
    /**
     * The XYZ tile service URL. Can specify multiple URLs for load-balancing.
     */
    urls: string[];
    /**
     * Tile layer attributions
     */
    attributions?: string[];
    /**
     * An optional function to load a tile given a URL. Use this to augment how
     * XYZ tiles are requested (eg. to add authentication headers).
     *
     * @since 0.15
     */
    tileLoadFunction?: TileLoadFunction;
};

/**
 * A layer component that display image tiles from a service with an XYZ tile access scheme
 *
 * @since 0.15
 */
export const XYZLayer: React.FC<XYZLayerProps> = ({ name, isHidden, extent, urls, attributions, tileLoadFunction }) => {
    const { map, renderDomBreadcrumbs } = useOLMap();
    const messages = useMapMessage();
    const layer = useLayerState<OLTileLayer>(name, isHidden, extent);
    React.useEffect(() => {
        if (!layer.current) {
            messages.addInfo('add xyz layer');
            const tileSource = new OLXYZSource({
                crossOrigin: 'anonymous',
                urls: urls,
                attributions: attributions,
                tileLoadFunction
            });
            const tileLayer = new OLTileLayer({
                extent,
                source: tileSource
            });
            tileLayer.set('name', name);
            layer.current = tileLayer;
            map.addLayer(tileLayer);
        }
        return () => {
            if (layer.current) {
                map.removeLayer(layer.current);
                messages.addInfo('removed xyz layer');
                layer.current.dispose();
                layer.current = undefined;
            }
        };
    }, []);

    if (renderDomBreadcrumbs) {
        // DOM breadcrumb so you know this component was indeed mounted
        return <Breadcrumb component="XYZLayer" />;
    }
    return null;
};
