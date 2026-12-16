import{s as e}from"./iframe-wMBe-WWW.js";import{t}from"./react-Ys2y4e-0.js";import{t as n}from"./dist-B-DbjDQD.js";import{a as r,c as i,i as a,n as o,o as s,r as c,s as l,t as u}from"./vector-style-editor-DF7iWmM5.js";import{t as d}from"./dist-DXBzktd1.js";import{Y as f,n as p,t as m}from"./color-brewer-CNHdZzij.js";import{t as h}from"./jsx-runtime-BCPalJB9.js";var g=e(t()),_=d(),v=h(),y={title:`Common Components`,decorators:[_.withKnobs],parameters:{docs:{description:{component:`A collection of reusable UI components used throughout the application.`}}}},b=()=>{let e=n(`Value changed`),[t,r]=g.useState(void 0);return v.jsx(l,{locale:`en`,value:t,onChange:t=>{e(t),r(t)}})},x=()=>{let e=n(`Value changed`),[t,i]=g.useState(void 0);return v.jsx(r,{locale:`en`,value:t,onChange:t=>{e(t),i(t)}})},S=()=>{let e=n(`Value changed`),t=(0,_.number)(`Min Value`,0),r=(0,_.number)(`Max Value`,100),[i,a]=g.useState(void 0);return v.jsx(s,{min:t,max:r,labelStepSize:r,locale:`en`,value:i,onChange:t=>{e(t),a(t)}})},C=()=>{let e=n(`Value changed`),[t,r]=g.useState(void 0);return v.jsx(a,{locale:`en`,value:t,onChange:t=>{e(t),r(t)}})},w=()=>{let e=n(`Value changed`),[t,r]=g.useState(void 0);return v.jsx(c,{locale:`en`,value:t,onChange:t=>{e(t),r(t)}})},T=()=>{let e=n(`color changed`),[t,r]=g.useState(void 0);return v.jsx(i,{locale:`en`,value:t,onChange:t=>{e(t),r(t)}})},E=()=>v.jsx(o,{onChange:n(`style changed`),locale:`en`,enablePoint:(0,_.boolean)(`Enable Point`,!0),enableLine:(0,_.boolean)(`Enable Line`,!0),enablePolygon:(0,_.boolean)(`Enable Polygon`,!0)}),D=()=>{let[e,t]=g.useState(f),r=n(`Style changed`);return v.jsx(u,{style:e,onChange:e=>{t(e),r(e)},enablePoint:(0,_.boolean)(`Enable Point`,!0),enableLine:(0,_.boolean)(`Enable Line`,!0),enablePolygon:(0,_.boolean)(`Enable Polygon`,!0),locale:`en`})},O={render:()=>{let e=p(),t,n={};for(let r of e)t||(t=r.scheme),n[r.displayName]=r.scheme;let r=(0,_.select)(`ColorBrewer Theme`,n,t);return v.jsx(m,{theme:r})},name:`ColorBrewer Swatch`};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`() => {
  const locale = DEFAULT_LOCALE;
  const act = action("Value changed");
  const [expr, setExpr] = React.useState<ExprOr<string> | undefined>(undefined);
  const onChange: React.ComponentProps<typeof StringExprEditor>["onChange"] = e => {
    act(e);
    setExpr(e);
  };
  return <StringExprEditor locale={locale} value={expr} onChange={onChange} />;
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`() => {
  const locale = DEFAULT_LOCALE;
  const act = action("Value changed");
  const [expr, setExpr] = React.useState<ExprOr<number> | undefined>(undefined);
  const onChange: React.ComponentProps<typeof NumberExprEditor>["onChange"] = e => {
    act(e);
    setExpr(e);
  };
  return <NumberExprEditor locale={locale} value={expr} onChange={onChange} />;
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`() => {
  const locale = DEFAULT_LOCALE;
  const act = action("Value changed");
  const min = number("Min Value", 0);
  const max = number("Max Value", 100);
  const [expr, setExpr] = React.useState<ExprOr<number> | undefined>(undefined);
  const onChange: React.ComponentProps<typeof SliderExprEditor>["onChange"] = e => {
    act(e);
    setExpr(e);
  };
  return <SliderExprEditor min={min} max={max} labelStepSize={max} locale={locale} value={expr} onChange={onChange} />;
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`() => {
  const locale = DEFAULT_LOCALE;
  const act = action("Value changed");
  const [expr, setExpr] = React.useState<ExprOr<string> | undefined>(undefined);
  const onChange: React.ComponentProps<typeof ColorExprEditor>["onChange"] = e => {
    act(e);
    setExpr(e);
  };
  return <ColorExprEditor locale={locale} value={expr} onChange={onChange} />;
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`() => {
  const locale = DEFAULT_LOCALE;
  const act = action("Value changed");
  const [expr, setExpr] = React.useState<ExprOr<boolean> | undefined>(undefined);
  const onChange: React.ComponentProps<typeof BooleanExprEditor>["onChange"] = e => {
    act(e);
    setExpr(e);
  };
  return <BooleanExprEditor locale={locale} value={expr} onChange={onChange} />;
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`() => {
  const act = action("color changed");
  const [color, setColor] = React.useState<string | undefined>(undefined);
  const onSetColor = (val: string) => {
    act(val);
    setColor(val);
  };
  return <ColorPicker locale="en" value={color} onChange={onSetColor} />;
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`() => {
  return <VectorStyleEditor onChange={action("style changed")} locale="en" enablePoint={boolean("Enable Point", true)} enableLine={boolean("Enable Line", true)} enablePolygon={boolean("Enable Polygon", true)} />;
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`() => {
  const [layerStyle, setLayerStyle] = React.useState<IVectorLayerStyle>(DEFAULT_VECTOR_LAYER_STYLE);
  const act = action("Style changed");
  const onChange = (st: IVectorLayerStyle) => {
    setLayerStyle(st);
    act(st);
  };
  return <VectorLayerStyleEditor style={layerStyle} onChange={onChange} enablePoint={boolean("Enable Point", true)} enableLine={boolean("Enable Line", true)} enablePolygon={boolean("Enable Polygon", true)} locale={DEFAULT_LOCALE} />;
}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  render: () => {
    const ramps = getColorBrewerRamps();
    let defaultValue;
    const options: any = {};
    for (const r of ramps) {
      if (!defaultValue) {
        defaultValue = r.scheme;
      }
      options[r.displayName] = r.scheme;
    }
    const scheme = select("ColorBrewer Theme", options, defaultValue);
    return <ColorBrewerSwatch theme={scheme!} />;
  },
  name: "ColorBrewer Swatch"
}`,...O.parameters?.docs?.source}}};var k=[`_StringExprEditor`,`_NumberExprEditor`,`_SliderExprEditor`,`_ColorExprEditor`,`_BooleanExprEditor`,`_ColorPicker`,`_VectorStyleEditor`,`_VectorLayerStyleEditor`,`_ColorBrewerSwatch`];export{w as _BooleanExprEditor,O as _ColorBrewerSwatch,C as _ColorExprEditor,T as _ColorPicker,x as _NumberExprEditor,S as _SliderExprEditor,b as _StringExprEditor,D as _VectorLayerStyleEditor,E as _VectorStyleEditor,k as __namedExportsOrder,y as default};