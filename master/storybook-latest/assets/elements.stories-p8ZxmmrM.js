import{s as e}from"./iframe-BsFqs5_N.js";import{t}from"./react-0DJPYv9_.js";import{i as n,n as r,r as i,t as a}from"./dist-Bpi7t5bB.js";import{t as o}from"./dist-B-DbjDQD.js";import{i as s}from"./string-BSenxJ_f.js";import{t as c}from"./jsx-runtime-C6a6_lXi.js";var l=e(t()),u=a();function d(){return`application.arrow-left.arrow-right.arrows-horizontal.caret-down.caret-up.chevron-down.chevron-left.chevron-right.chevron-up.cog.comment.comparison.cross.delete.edit.error.folder-close.geosearch.hand.home.info-sign.issue.layer.layers.map.media.menu-closed.menu-open.minus.multi-select.new-layer.path-search.play.plus.print.properties.search.select.small-cross.stop.th.tick.trash.upload.warning-sign.zoom-to-fit`.split(`.`)}var f=c(),p={title:`Common Elements`,decorators:[u.withKnobs],parameters:{docs:{description:{component:`This group documents the abstract UI element layer used across the application.

Abstract UI elements are backed by a particular UI toolkit implementation of this abstraction. The default toolkit is \`MinimalProvider\`, a lightweight implementation using semantic HTML and CSS custom properties.

## What these stories validate
- Element contracts exposed by the element context
- Visual consistency across providers
- Common interaction states (active, disabled, loading)
- Composition patterns for forms, menus, and layout primitives

## Usage guidance
Use these stories as the baseline reference when building new UI so feature screens stay aligned with shared element behavior and styling.
`}}}},m={render:()=>{let{Heading:e}=n();return f.jsxs(f.Fragment,{children:[f.jsx(e,{level:1,children:`Heading 1`}),f.jsx(e,{level:2,children:`Heading 2`}),f.jsx(e,{level:3,children:`Heading 3`}),f.jsx(e,{level:4,children:`Heading 4`}),f.jsx(e,{level:5,children:`Heading 5`}),f.jsx(e,{level:6,children:`Heading 6`})]})}},h={render:()=>{let{Text:e}=n(),t=(0,u.select)(`Component`,[`span`,`p`,`div`],`span`),r=(0,u.text)(`Content`,`This is some text content`);return f.jsxs(f.Fragment,{children:[f.jsx(e,{component:t,children:r}),f.jsx(`br`,{}),f.jsx(`br`,{}),f.jsx(`p`,{children:`This is an unstyled p`}),f.jsx(`br`,{}),f.jsx(`br`,{}),f.jsx(`span`,{children:`This is an unstyled span`}),f.jsx(`br`,{}),f.jsx(`br`,{}),f.jsx(`div`,{children:`This is an unstyled div`}),f.jsx(`br`,{}),f.jsx(`br`,{})]})}},g={render:()=>{let{Button:e}=n(),t=(0,u.text)(`Label`,`Click me`),r=(0,u.select)(`Icon name`,d(),void 0),i=(0,u.select)(`Variant`,[`primary`,`warning`,`success`,`danger`],`primary`),a=(0,u.boolean)(`Disabled`,!1),c=(0,u.boolean)(`Loading`,!1),l=(0,u.boolean)(`Minimal`,!1),p=(0,u.boolean)(`Active`,!1),m=(0,u.text)(`title`,`Click me to do stuff`);return s(r)&&(r=void 0),f.jsx(f.Fragment,{children:f.jsx(e,{variant:i,icon:r,title:m,loading:c,disabled:a,minimal:l,active:p,onClick:o(`clicked`),children:t})})},name:`Button`},_={render:()=>{let{Button:e,Heading:t}=n();return f.jsxs(f.Fragment,{children:[f.jsx(t,{level:3,children:`Standard Variants`}),f.jsxs(`div`,{children:[f.jsx(e,{variant:`primary`,children:`Primary`}),f.jsx(e,{variant:`danger`,children:`Danger`}),f.jsx(e,{variant:`warning`,children:`Warning`}),f.jsx(e,{variant:`success`,children:`Success`})]}),f.jsx(t,{level:3,children:`With Icons`}),f.jsxs(`div`,{children:[f.jsx(e,{icon:`chevron-up`,variant:`primary`,children:`Primary`}),f.jsx(e,{icon:`chevron-down`,variant:`danger`,children:`Danger`}),f.jsx(e,{icon:`cog`,variant:`warning`,children:`Warning`}),f.jsx(e,{icon:`info-sign`,variant:`success`,children:`Success`})]})]})},name:`Button Variants`},v={render:()=>{let{Radio:e}=n();return f.jsxs(f.Fragment,{children:[f.jsx(e,{label:`Foo`,name:`setting`,value:`foo`,onChange:o(`Value changed`)}),f.jsx(e,{label:`Bar`,name:`setting`,value:`bar`,onChange:o(`Value changed`)})]})}},y={render:()=>{let{Slider:e}=n(),t=(0,u.number)(`Min`,0),r=(0,u.number)(`Max`,100),i=(0,u.number)(`Step size`,1),a=(0,u.number)(`Label step size`,5),[s,c]=l.useState(10),d=(0,u.boolean)(`Disabled`,!1),p=o(`Value changed`);return f.jsx(e,{min:t,max:r,stepSize:i,labelStepSize:a,value:s,disabled:d,onChange:e=>{p(e),c(e)}})},name:`Slider`},b={render:()=>{let{Button:e,Collapsible:t}=n(),[r,i]=l.useState(!1);return f.jsxs(f.Fragment,{children:[f.jsx(e,{onClick:e=>i(!r),children:`Click me to toggle`}),f.jsx(t,{isOpen:r,children:f.jsx(`p`,{children:`Toggled content`})})]})},name:`Collapsible`},x={render:()=>{let{Callout:e}=n(),t=(0,u.select)(`Variant`,[`primary`,`warning`,`success`,`danger`],`primary`);return f.jsx(e,{variant:t,title:`Attention!`,children:f.jsx(`p`,{children:`This is a callout. Thank you for your attention.`})})},name:`Callout`},S={render:()=>{let{Checkbox:e}=n(),[t,r]=l.useState(!1),i=(0,u.text)(`Label`,`My Checkbox`),a=(0,u.boolean)(`Disabled`,!1),s=o(`Value changed`);return f.jsx(e,{checked:t,label:i,disabled:a,onChange:e=>{s(e),r(e.target.checked)}})},name:`Checkbox`},C={render:()=>{let{Card:e,Heading:t}=n();return f.jsxs(e,{children:[f.jsx(t,{level:3,children:`Card Title`}),f.jsx(`p`,{children:`This is some card content`})]})},name:`Card`},w={render:()=>{let{Icon:e}=n();return f.jsx(`div`,{style:{display:`flex`,flexWrap:`wrap`,alignItems:`center`,gap:20},children:d().map(t=>f.jsxs(`div`,{style:{width:120,display:`inline-flex`,flexDirection:`column`,alignItems:`center`},children:[f.jsx(e,{icon:t,iconSize:30}),t]}))})},name:`Icon`},T={render:()=>{let{InputGroup:e}=n(),t=(0,u.boolean)(`Round`,!1),r=(0,u.text)(`Placeholder`,`Type some text here ...`),[i,a]=l.useState(``),c=(0,u.select)(`Icon name`,d(),`error`);s(c)&&(c=void 0);let p=o(`Value changed`);return f.jsx(e,{round:t,leftIcon:c,value:i,placeholder:r,onChange:e=>{p(e),a(e.target.value)}})},name:`InputGroup`},E={render:()=>{let{InputGroup:e,Button:t}=n(),r=(0,u.boolean)(`Round`,!1),i=(0,u.text)(`Placeholder`,`Type some text here ...`),[a,c]=l.useState(``),p=(0,u.select)(`Icon name`,d(),`error`);s(p)&&(p=void 0);let m=o(`Value changed`);return f.jsx(e,{round:r,leftIcon:p,value:a,placeholder:i,onChange:e=>{m(e),c(e.target.value)},rightElement:f.jsx(t,{variant:`primary`,icon:`edit`,onClick:o(`clicked`)})})},name:`InputGroup with right element`},D={render:()=>{let{NonIdealState:e}=n(),t=(0,u.text)(`Title`,`Title`),r=(0,u.text)(`Description`,`Some description`),i=(0,u.select)(`Icon name`,d(),`error`);return s(i)&&(i=void 0),f.jsx(e,{icon:i,title:t,description:r})},name:`NonIdealState`},O={render:()=>{let{NonIdealState:e,Button:t}=n(),r=(0,u.text)(`Title`,`Title`),i=(0,u.text)(`Description`,`Some description`),a=(0,u.select)(`Icon name`,d(),`error`);return s(a)&&(a=void 0),f.jsx(e,{icon:a,title:r,description:i,action:f.jsx(t,{variant:`primary`,onClick:o(`clicked`),children:`My Action`})})},name:`NonIdealState with action`},k={render:()=>{let{NumericInput:e}=n(),[t,r]=l.useState(10),i=(0,u.number)(`Min`,0),a=(0,u.number)(`Max`,100),s=(0,u.boolean)(`Disabled`,!1),c=o(`Value changed`);return f.jsx(e,{value:t,onChange:e=>{c(e),r(e)},min:i,max:a,disabled:s})},name:`NumericInput`},A={render:()=>{let{Switch:e}=n(),[t,r]=l.useState(!1),i=(0,u.text)(`Label`,`My Switch`),a=(0,u.boolean)(`Disabled`,!1),s=o(`Value changed`);return f.jsx(e,{checked:t,label:i,disabled:a,onChange:e=>{s(e),r(e.target.checked)}})},name:`Switch`},j={render:()=>{let{Select:e}=n(),[t,r]=l.useState(`foo`),i=o(`Value changed`),a=(0,u.boolean)(`Fill`,!1);return f.jsx(e,{fill:a,value:t,onChange:e=>{i(e),r(e)},items:[{value:`foo`,label:`Foo`},{value:`bar`,label:`Bar`},{value:`baz`,label:`Baz`}]})},name:`Select`},M={render:()=>{let[e,t]=l.useState(void 0),n=o(`Value changed`),r=(0,u.boolean)(`Fill`,!1);return f.jsx(i,{fill:r,placeholder:`Choose one ...`,value:e,onChange:e=>{n(e),t(e)},items:[{value:`foo`,label:`Foo`},{value:`bar`,label:`Bar`},{value:`baz`,label:`Baz`}]})},name:`Select with placeholder`},N={render:()=>{let{Spinner:e}=n(),t=(0,u.select)(`Variant`,[`primary`,`warning`,`success`,`danger`],`primary`),r=(0,u.select)(`Size Preset`,[`small`,`standard`,`large`],`standard`);return f.jsx(e,{variant:t,sizePreset:r})},name:`Spinner`},P={render:()=>{let{Button:e}=n(),t=(0,u.boolean)(`Vertical Orientation`,!1);return f.jsx(f.Fragment,{children:f.jsxs(r,{vertical:t,children:[f.jsx(e,{variant:`primary`,onClick:o(`clicked`),children:`Primary`}),f.jsx(e,{variant:`danger`,onClick:o(`clicked`),children:`Danger`}),f.jsx(e,{variant:`warning`,onClick:o(`clicked`),children:`Warning`}),f.jsx(e,{variant:`success`,onClick:o(`clicked`),children:`Success`})]})})},name:`Element Group`},F={render:()=>{let{Toaster:e,Button:t}=n(),r=l.useRef(null),i=(0,u.select)(`Variant`,[`primary`,`warning`,`success`,`danger`],`primary`),a=(0,u.text)(`Message`,`This is a toast notification`),o=(0,u.select)(`Icon name`,d(),`info-sign`);return s(o)&&(o=void 0),f.jsxs(f.Fragment,{children:[f.jsx(t,{variant:`primary`,onClick:()=>{r.current?.show({message:a,variant:i,icon:o})},children:`Show Toast`}),f.jsx(e,{usePortal:!1,position:`top`,ref:r})]})},name:`Toaster`},I={render:()=>{let{Dialog:e,Button:t,DialogBody:r,DialogFooter:i,DialogFooterActions:a}=n(),[o,c]=l.useState(!1),p=(0,u.text)(`Title`,`Dialog Title`),m=(0,u.select)(`Icon name`,d(),`info-sign`);return s(m)&&(m=void 0),f.jsxs(f.Fragment,{children:[f.jsx(t,{variant:`primary`,onClick:()=>c(!0),children:`Open Dialog`}),f.jsxs(e,{isOpen:o,title:p,icon:m,usePortal:!1,onClose:()=>c(!1),children:[f.jsx(r,{children:f.jsx(`p`,{children:`This is the dialog body content.`})}),f.jsx(i,{children:f.jsx(a,{children:f.jsx(t,{variant:`primary`,onClick:()=>c(!1),children:`Close`})})})]})]})},name:`Dialog`},L={render:()=>{let{FileInput:e}=n(),t=(0,u.boolean)(`Fill`,!1),r=(0,u.text)(`Text`,`Choose file...`),i=(0,u.text)(`Button text`,`Browse`);return f.jsx(e,{fill:t,text:r,buttonText:i,onInputChange:o(`Input changed`)})},name:`FileInput`},R={render:()=>{let{EditableText:e}=n(),[t,r]=l.useState(`Click to edit me`),i=o(`Value changed`);return f.jsx(e,{value:t,onChange:e=>{i(e),r(e)}})},name:`EditableText`},z={render:()=>{let{MenuComponent:e}=n(),t={label:`Recent Files`,iconClass:`folder-close`,childItems:[{label:`Parcels.geojson`,invoke:o(`Parcels clicked`)},{label:`Roads.geojson`,invoke:o(`Roads clicked`)},{label:`Utilities.sdf`,enabled:!1}]},r=[{label:`Open`,iconClass:`folder-horizontal-open`,invoke:o(`Open clicked`)},{label:`Save`,iconClass:`file-save`,invoke:o(`Save clicked`)},t,{isSeparator:!0},{label:`Disabled item`,enabled:!1}];return f.jsx(`div`,{style:{width:260},children:f.jsx(e,{items:r,onInvoked:o(`Menu item invoked`)})})},name:`MenuComponent`},B={render:()=>{let{TabSet:e}=n(),[t,r]=l.useState(`tab-1`),i=o(`Tab changed`);return f.jsx(e,{id:`demo-tabs`,activeTabId:t,onTabChanged:e=>{i(e),r(e)},tabs:[{id:`tab-1`,title:`Overview`,content:f.jsx(`p`,{children:`This is the overview tab content.`})},{id:`tab-2`,title:`Details`,content:f.jsx(`p`,{children:`This is the details tab content.`})},{id:`tab-3`,title:`Settings`,content:f.jsx(`p`,{children:`This is the settings tab content.`})}]})},name:`TabSet`},V={render:()=>{let{Popover:e,Button:t,Card:r}=n(),i=(0,u.select)(`Position`,[`left`,`bottom`,`right`,`top`],`right`),a=(0,u.boolean)(`Minimal`,!1);return f.jsxs(e,{usePortal:!1,minimal:a,position:i,children:[f.jsx(t,{variant:`primary`,children:`Toggle Popover`}),f.jsx(r,{children:f.jsx(`p`,{style:{margin:0},children:`This is popover content.`})})]})},name:`Popover`},H={render:()=>{let{Drawer:e,Button:t}=n(),[r,i]=l.useState(!1),a=(0,u.select)(`Position`,[`left`,`bottom`,`right`,`top`],`right`),o=(0,u.select)(`Icon name`,d(),`cog`);return s(o)&&(o=void 0),f.jsxs(f.Fragment,{children:[f.jsx(t,{variant:`primary`,onClick:()=>i(!0),children:`Open Drawer`}),f.jsxs(e,{isOpen:r,position:a,title:`Drawer Title`,icon:o,onClose:()=>i(!1),children:[f.jsx(`p`,{children:`This is the drawer content.`}),f.jsx(t,{variant:`primary`,onClick:()=>i(!1),children:`Close Drawer`})]})]})},name:`Drawer`},U={render:()=>{let{HtmlTable:e}=n(),t=(0,u.boolean)(`Condensed`,!1),r=(0,u.boolean)(`Bordered`,!1);return f.jsxs(e,{condensed:t,bordered:r,children:[f.jsx(`thead`,{children:f.jsxs(`tr`,{children:[f.jsx(`th`,{children:`Name`}),f.jsx(`th`,{children:`Status`}),f.jsx(`th`,{children:`Type`})]})}),f.jsxs(`tbody`,{children:[f.jsxs(`tr`,{children:[f.jsx(`td`,{children:`Main Roads`}),f.jsx(`td`,{children:`Visible`}),f.jsx(`td`,{children:`Vector`})]}),f.jsxs(`tr`,{children:[f.jsx(`td`,{children:`Parcels`}),f.jsx(`td`,{children:`Hidden`}),f.jsx(`td`,{children:`Vector`})]}),f.jsxs(`tr`,{children:[f.jsx(`td`,{children:`Aerial`}),f.jsx(`td`,{children:`Visible`}),f.jsx(`td`,{children:`Raster`})]})]})]})},name:`HtmlTable`},W={render:()=>{let{Button:e,DialogContainer:t,DialogShell:r,DialogHeader:i,DialogBody:a,DialogFooter:s,DialogFooterActions:c}=n();return f.jsx(t,{style:{position:`relative`,minHeight:280},children:f.jsxs(r,{style:{width:460,margin:`0 auto`},children:[f.jsx(i,{children:f.jsx(`h5`,{style:{margin:0},children:`Composed Dialog Layout`})}),f.jsx(a,{children:f.jsx(`p`,{children:`This story demonstrates the low-level dialog composition primitives.`})}),f.jsx(s,{children:f.jsxs(c,{children:[f.jsx(e,{minimal:!0,onClick:o(`Cancel clicked`),children:`Cancel`}),f.jsx(e,{variant:`primary`,onClick:o(`Save clicked`),children:`Save`})]})})]})})},name:`Dialog composition`},G={render:()=>{let{FormGroup:e,InputGroup:t,NumericInput:r,Checkbox:i,Radio:a,Switch:s,Select:c,FileInput:d,EditableText:p,Slider:m}=n(),h=(0,u.boolean)(`Inline FormGroup Layout`,!1),[g,_]=l.useState(`Jane Doe`),[v,y]=l.useState(28),[b,x]=l.useState(!0),[S,C]=l.useState(!1),[w,T]=l.useState(`light`),[E,D]=l.useState(`Click to edit biography`),[O,k]=l.useState(75),[A,j]=l.useState(`basic`),M=e=>{o(`Name changed`)(e.target.value),_(e.target.value)},N=e=>{o(`Age changed`)(e),y(e)},P=e=>{o(`Subscribe changed`)(e.target.checked),x(e.target.checked)},F=e=>{o(`Plan changed`)(e.target.value),j(e.target.value)};return f.jsxs(`div`,{style:{maxWidth:480},children:[f.jsx(e,{label:`Name`,labelFor:`fg-name`,inline:h,children:f.jsx(t,{id:`fg-name`,value:g,onChange:M})}),f.jsx(e,{label:`Age`,inline:h,children:f.jsx(r,{min:0,max:120,value:v,onChange:N})}),f.jsx(e,{label:`Theme`,labelFor:`fg-theme`,inline:h,children:f.jsx(c,{id:`fg-theme`,value:w,onChange:e=>{o(`Theme changed`)(e),T(e)},items:[{value:`light`,label:`Light`},{value:`dark`,label:`Dark`},{value:`contrast`,label:`High Contrast`}]})}),f.jsxs(e,{label:`Plan`,inline:h,children:[f.jsx(a,{name:`plan`,value:`basic`,label:`Basic`,checked:A===`basic`,onChange:F}),f.jsx(a,{name:`plan`,value:`pro`,label:`Pro`,checked:A===`pro`,onChange:F})]}),f.jsx(e,{label:`Subscribe`,labelFor:`fg-subscribe`,inline:h,children:f.jsx(i,{id:`fg-subscribe`,checked:b,onChange:P,label:`Subscribe to newsletter`})}),f.jsx(e,{label:`Advanced mode`,inline:h,children:f.jsx(s,{checked:S,onChange:e=>{o(`Advanced mode changed`)(e.target.checked),C(e.target.checked)},label:`Enable advanced features`})}),f.jsx(e,{label:`Attachment`,inline:h,children:f.jsx(d,{text:`No file chosen`,buttonText:`Select file`,onInputChange:o(`Attachment changed`)})}),f.jsx(e,{label:`Biography`,inline:h,children:f.jsx(p,{value:E,onChange:e=>{o(`Bio changed`)(e),D(e)}})}),f.jsx(e,{label:`Quality`,inline:h,children:f.jsx(m,{min:0,max:100,stepSize:5,labelStepSize:20,value:O,onChange:e=>{o(`Quality changed`)(e),k(e)}})})]})},name:`FormGroup with common fields`};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Heading
    } = useElementContext();
    return <>
        <Heading level={1}>Heading 1</Heading>
        <Heading level={2}>Heading 2</Heading>
        <Heading level={3}>Heading 3</Heading>
        <Heading level={4}>Heading 4</Heading>
        <Heading level={5}>Heading 5</Heading>
        <Heading level={6}>Heading 6</Heading>
      </>;
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Text
    } = useElementContext();
    const component = select("Component", ["span", "p", "div"], "span");
    const content = text("Content", "This is some text content");
    return <>
        <Text component={component}>{content}</Text>
        <br />
        <br />
        <p>This is an unstyled p</p>
        <br />
        <br />
        <span>This is an unstyled span</span>
        <br />
        <br />
        <div>This is an unstyled div</div>
        <br />
        <br />
      </>;
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Button
    } = useElementContext();
    const label = text("Label", "Click me");
    let icon: SvgIconName | undefined = select("Icon name", getIconNames(), undefined);
    const variant = select("Variant", ["primary", "warning", "success", "danger"], "primary");
    const disabled = boolean("Disabled", false);
    const loading = boolean("Loading", false);
    const minimal = boolean("Minimal", false);
    const active = boolean("Active", false);
    const title = text("title", "Click me to do stuff");
    if (strIsNullOrEmpty(icon)) icon = undefined;
    return <>
        <Button variant={variant} icon={icon} title={title} loading={loading} disabled={disabled} minimal={minimal} active={active} onClick={action("clicked")}>
          {label}
        </Button>
      </>;
  },
  name: "Button"
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Button,
      Heading
    } = useElementContext();
    return <>
        <Heading level={3}>Standard Variants</Heading>
        <div>
          <Button variant="primary">Primary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="warning">Warning</Button>
          <Button variant="success">Success</Button>
        </div>
        <Heading level={3}>With Icons</Heading>
        <div>
          <Button icon="chevron-up" variant="primary">
            Primary
          </Button>
          <Button icon="chevron-down" variant="danger">
            Danger
          </Button>
          <Button icon="cog" variant="warning">
            Warning
          </Button>
          <Button icon="info-sign" variant="success">
            Success
          </Button>
        </div>
      </>;
  },
  name: "Button Variants"
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Radio
    } = useElementContext();
    return <>
        <Radio label="Foo" name="setting" value="foo" onChange={action("Value changed")} />
        <Radio label="Bar" name="setting" value="bar" onChange={action("Value changed")} />
      </>;
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Slider
    } = useElementContext();
    const min = number("Min", 0);
    const max = number("Max", 100);
    const stepSize = number("Step size", 1);
    const labelStepSize = number("Label step size", 5);
    const [localValue, setLocalValue] = React.useState(10);
    const disabled = boolean("Disabled", false);
    const act = action("Value changed");
    const onChange: React.ComponentProps<typeof Slider>["onChange"] = e => {
      act(e);
      setLocalValue(e);
    };
    return <Slider min={min} max={max} stepSize={stepSize} labelStepSize={labelStepSize} value={localValue} disabled={disabled} onChange={onChange} />;
  },
  name: "Slider"
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Button,
      Collapsible
    } = useElementContext();
    const [isOpen, setIsOpen] = React.useState(false);
    return <>
        <Button onClick={e => setIsOpen(!isOpen)}>Click me to toggle</Button>
        <Collapsible isOpen={isOpen}>
          <p>Toggled content</p>
        </Collapsible>
      </>;
  },
  name: "Collapsible"
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Callout
    } = useElementContext();
    const variant = select("Variant", ["primary", "warning", "success", "danger"], "primary");
    return <Callout variant={variant} title="Attention!">
        <p>This is a callout. Thank you for your attention.</p>
      </Callout>;
  },
  name: "Callout"
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Checkbox
    } = useElementContext();
    const [isChecked, setIsChecked] = React.useState(false);
    let label = text("Label", "My Checkbox");
    const disabled = boolean("Disabled", false);
    const act = action("Value changed");
    const onChange: React.ComponentProps<typeof Checkbox>["onChange"] = e => {
      act(e);
      setIsChecked(e.target.checked);
    };
    return <Checkbox checked={isChecked} label={label} disabled={disabled} onChange={onChange} />;
  },
  name: "Checkbox"
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Card,
      Heading
    } = useElementContext();
    return <Card>
        <Heading level={3}>Card Title</Heading>
        <p>This is some card content</p>
      </Card>;
  },
  name: "Card"
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Icon
    } = useElementContext();
    return <div style={{
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 20
    }}>
        {getIconNames().map(iconName => <div style={{
        width: 120,
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center"
      }}>
            <Icon icon={iconName} iconSize={30} />
            {iconName}
          </div>)}
      </div>;
  },
  name: "Icon"
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      InputGroup
    } = useElementContext();
    const round = boolean("Round", false);
    const placeholder = text("Placeholder", "Type some text here ...");
    const [localValue, setLocalValue] = React.useState("");
    let icon: SvgIconName | undefined = select("Icon name", getIconNames(), "error");
    if (strIsNullOrEmpty(icon)) icon = undefined;
    const act = action("Value changed");
    const onChange: React.ComponentProps<typeof InputGroup>["onChange"] = e => {
      act(e);
      setLocalValue(e.target.value);
    };
    return <InputGroup round={round} leftIcon={icon} value={localValue} placeholder={placeholder} onChange={onChange} />;
  },
  name: "InputGroup"
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      InputGroup,
      Button
    } = useElementContext();
    const round = boolean("Round", false);
    const placeholder = text("Placeholder", "Type some text here ...");
    const [localValue, setLocalValue] = React.useState("");
    let icon: SvgIconName | undefined = select("Icon name", getIconNames(), "error");
    if (strIsNullOrEmpty(icon)) icon = undefined;
    const act = action("Value changed");
    const onChange: React.ComponentProps<typeof InputGroup>["onChange"] = e => {
      act(e);
      setLocalValue(e.target.value);
    };
    return <InputGroup round={round} leftIcon={icon} value={localValue} placeholder={placeholder} onChange={onChange} rightElement={<Button variant="primary" icon="edit" onClick={action("clicked")} />} />;
  },
  name: "InputGroup with right element"
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      NonIdealState
    } = useElementContext();
    const title = text("Title", "Title");
    const desc = text("Description", "Some description");
    let icon: SvgIconName | undefined = select("Icon name", getIconNames(), "error");
    if (strIsNullOrEmpty(icon)) icon = undefined;
    return <NonIdealState icon={icon} title={title} description={desc} />;
  },
  name: "NonIdealState"
}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      NonIdealState,
      Button
    } = useElementContext();
    const title = text("Title", "Title");
    const desc = text("Description", "Some description");
    let icon: SvgIconName | undefined = select("Icon name", getIconNames(), "error");
    if (strIsNullOrEmpty(icon)) icon = undefined;
    return <NonIdealState icon={icon} title={title} description={desc} action={<Button variant="primary" onClick={action("clicked")}>
            My Action
          </Button>} />;
  },
  name: "NonIdealState with action"
}`,...O.parameters?.docs?.source}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      NumericInput
    } = useElementContext();
    const [localValue, setLocalValue] = React.useState(10);
    const min = number("Min", 0);
    const max = number("Max", 100);
    const disabled = boolean("Disabled", false);
    const act = action("Value changed");
    const onChange: React.ComponentProps<typeof NumericInput>["onChange"] = e => {
      act(e);
      setLocalValue(e);
    };
    return <NumericInput value={localValue} onChange={onChange} min={min} max={max} disabled={disabled} />;
  },
  name: "NumericInput"
}`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Switch
    } = useElementContext();
    const [isChecked, setIsChecked] = React.useState(false);
    let label = text("Label", "My Switch");
    const disabled = boolean("Disabled", false);
    const act = action("Value changed");
    const onChange: React.ComponentProps<typeof Switch>["onChange"] = e => {
      act(e);
      setIsChecked(e.target.checked);
    };
    return <Switch checked={isChecked} label={label} disabled={disabled} onChange={onChange} />;
  },
  name: "Switch"
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Select
    } = useElementContext();
    const [localValue, setLocalValue] = React.useState<string | undefined>("foo");
    const act = action("Value changed");
    const fill = boolean("Fill", false);
    const onChange: React.ComponentProps<typeof Select>["onChange"] = e => {
      act(e);
      setLocalValue(e);
    };
    const items = [{
      value: "foo",
      label: "Foo"
    }, {
      value: "bar",
      label: "Bar"
    }, {
      value: "baz",
      label: "Baz"
    }];
    return <Select fill={fill} value={localValue} onChange={onChange} items={items} />;
  },
  name: "Select"
}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [localValue, setLocalValue] = React.useState<string | undefined>(undefined);
    const act = action("Value changed");
    const fill = boolean("Fill", false);
    const onChange: React.ComponentProps<typeof TypedSelect<string, true>>["onChange"] = e => {
      act(e);
      setLocalValue(e);
    };
    const items = [{
      value: "foo",
      label: "Foo"
    }, {
      value: "bar",
      label: "Bar"
    }, {
      value: "baz",
      label: "Baz"
    }];
    return <TypedSelect<string, true> fill={fill} placeholder="Choose one ..." value={localValue} onChange={onChange} items={items} />;
  },
  name: "Select with placeholder"
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Spinner
    } = useElementContext();
    const variant = select("Variant", ["primary", "warning", "success", "danger"], "primary");
    const size = select("Size Preset", ["small", "standard", "large"], "standard");
    return <Spinner variant={variant} sizePreset={size} />;
  },
  name: "Spinner"
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Button
    } = useElementContext();
    const vertical = boolean("Vertical Orientation", false);
    return <>
        <ElementGroup vertical={vertical}>
          <Button variant="primary" onClick={action("clicked")}>
            Primary
          </Button>
          <Button variant="danger" onClick={action("clicked")}>
            Danger
          </Button>
          <Button variant="warning" onClick={action("clicked")}>
            Warning
          </Button>
          <Button variant="success" onClick={action("clicked")}>
            Success
          </Button>
        </ElementGroup>
      </>;
  },
  name: "Element Group"
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Toaster,
      Button
    } = useElementContext();
    const toasterRef = React.useRef<IToasterRef>(null);
    const variant = select("Variant", ["primary", "warning", "success", "danger"], "primary");
    const message = text("Message", "This is a toast notification");
    let icon: SvgIconName | undefined = select("Icon name", getIconNames(), "info-sign");
    if (strIsNullOrEmpty(icon)) icon = undefined;
    const onShow = () => {
      toasterRef.current?.show({
        message,
        variant,
        icon
      });
    };
    return <>
        <Button variant="primary" onClick={onShow}>
          Show Toast
        </Button>
        <Toaster usePortal={false} position="top" ref={toasterRef} />
      </>;
  },
  name: "Toaster"
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Dialog,
      Button,
      DialogBody,
      DialogFooter,
      DialogFooterActions
    } = useElementContext();
    const [isOpen, setIsOpen] = React.useState(false);
    const title = text("Title", "Dialog Title");
    let icon: SvgIconName | undefined = select("Icon name", getIconNames(), "info-sign");
    if (strIsNullOrEmpty(icon)) icon = undefined;
    return <>
        <Button variant="primary" onClick={() => setIsOpen(true)}>
          Open Dialog
        </Button>
        <Dialog isOpen={isOpen} title={title} icon={icon} usePortal={false} onClose={() => setIsOpen(false)}>
          <DialogBody>
            <p>This is the dialog body content.</p>
          </DialogBody>
          <DialogFooter>
            <DialogFooterActions>
              <Button variant="primary" onClick={() => setIsOpen(false)}>
                Close
              </Button>
            </DialogFooterActions>
          </DialogFooter>
        </Dialog>
      </>;
  },
  name: "Dialog"
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      FileInput
    } = useElementContext();
    const fill = boolean("Fill", false);
    const fileText = text("Text", "Choose file...");
    const buttonText = text("Button text", "Browse");
    return <FileInput fill={fill} text={fileText} buttonText={buttonText} onInputChange={action("Input changed")} />;
  },
  name: "FileInput"
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      EditableText
    } = useElementContext();
    const [localValue, setLocalValue] = React.useState("Click to edit me");
    const act = action("Value changed");
    const onChange: React.ComponentProps<typeof EditableText>["onChange"] = value => {
      act(value);
      setLocalValue(value);
    };
    return <EditableText value={localValue} onChange={onChange} />;
  },
  name: "EditableText"
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      MenuComponent
    } = useElementContext();
    const recentFilesSubMenu: IInlineMenu = {
      label: "Recent Files",
      iconClass: "folder-close",
      childItems: [{
        label: "Parcels.geojson",
        invoke: action("Parcels clicked")
      }, {
        label: "Roads.geojson",
        invoke: action("Roads clicked")
      }, {
        label: "Utilities.sdf",
        enabled: false
      }]
    };
    const items: IItem[] = [{
      label: "Open",
      iconClass: "folder-horizontal-open",
      invoke: action("Open clicked")
    }, {
      label: "Save",
      iconClass: "file-save",
      invoke: action("Save clicked")
    }, recentFilesSubMenu, {
      isSeparator: true
    }, {
      label: "Disabled item",
      enabled: false
    }];
    return <div style={{
      width: 260
    }}>
        <MenuComponent items={items} onInvoked={action("Menu item invoked")} />
      </div>;
  },
  name: "MenuComponent"
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      TabSet
    } = useElementContext();
    const [activeTabId, setActiveTabId] = React.useState<string | number>("tab-1");
    const act = action("Tab changed");
    const onTabChanged: React.ComponentProps<typeof TabSet>["onTabChanged"] = tabId => {
      act(tabId);
      setActiveTabId(tabId);
    };
    return <TabSet id="demo-tabs" activeTabId={activeTabId} onTabChanged={onTabChanged} tabs={[{
      id: "tab-1",
      title: "Overview",
      content: <p>This is the overview tab content.</p>
    }, {
      id: "tab-2",
      title: "Details",
      content: <p>This is the details tab content.</p>
    }, {
      id: "tab-3",
      title: "Settings",
      content: <p>This is the settings tab content.</p>
    }]} />;
  },
  name: "TabSet"
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Popover,
      Button,
      Card
    } = useElementContext();
    const position = select("Position", ["left", "bottom", "right", "top"], "right");
    const minimal = boolean("Minimal", false);
    return <Popover usePortal={false} minimal={minimal} position={position}>
        <Button variant="primary">Toggle Popover</Button>
        <Card>
          <p style={{
          margin: 0
        }}>This is popover content.</p>
        </Card>
      </Popover>;
  },
  name: "Popover"
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Drawer,
      Button
    } = useElementContext();
    const [isOpen, setIsOpen] = React.useState(false);
    const position = select("Position", ["left", "bottom", "right", "top"], "right");
    let icon: SvgIconName | undefined = select("Icon name", getIconNames(), "cog");
    if (strIsNullOrEmpty(icon)) icon = undefined;
    return <>
        <Button variant="primary" onClick={() => setIsOpen(true)}>
          Open Drawer
        </Button>
        <Drawer isOpen={isOpen} position={position} title="Drawer Title" icon={icon} onClose={() => setIsOpen(false)}>
          <p>This is the drawer content.</p>
          <Button variant="primary" onClick={() => setIsOpen(false)}>
            Close Drawer
          </Button>
        </Drawer>
      </>;
  },
  name: "Drawer"
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      HtmlTable
    } = useElementContext();
    const condensed = boolean("Condensed", false);
    const bordered = boolean("Bordered", false);
    return <HtmlTable condensed={condensed} bordered={bordered}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Status</th>
            <th>Type</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Main Roads</td>
            <td>Visible</td>
            <td>Vector</td>
          </tr>
          <tr>
            <td>Parcels</td>
            <td>Hidden</td>
            <td>Vector</td>
          </tr>
          <tr>
            <td>Aerial</td>
            <td>Visible</td>
            <td>Raster</td>
          </tr>
        </tbody>
      </HtmlTable>;
  },
  name: "HtmlTable"
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      Button,
      DialogContainer,
      DialogShell,
      DialogHeader,
      DialogBody,
      DialogFooter,
      DialogFooterActions
    } = useElementContext();
    return <DialogContainer style={{
      position: "relative",
      minHeight: 280
    }}>
        <DialogShell style={{
        width: 460,
        margin: "0 auto"
      }}>
          <DialogHeader>
            <h5 style={{
            margin: 0
          }}>Composed Dialog Layout</h5>
          </DialogHeader>
          <DialogBody>
            <p>This story demonstrates the low-level dialog composition primitives.</p>
          </DialogBody>
          <DialogFooter>
            <DialogFooterActions>
              <Button minimal={true} onClick={action("Cancel clicked")}>
                Cancel
              </Button>
              <Button variant="primary" onClick={action("Save clicked")}>
                Save
              </Button>
            </DialogFooterActions>
          </DialogFooter>
        </DialogShell>
      </DialogContainer>;
  },
  name: "Dialog composition"
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  render: () => {
    const {
      FormGroup,
      InputGroup,
      NumericInput,
      Checkbox,
      Radio,
      Switch,
      Select,
      FileInput,
      EditableText,
      Slider
    } = useElementContext();
    const inline = boolean("Inline FormGroup Layout", false);
    const [nameValue, setNameValue] = React.useState("Jane Doe");
    const [ageValue, setAgeValue] = React.useState(28);
    const [subscribed, setSubscribed] = React.useState(true);
    const [advancedMode, setAdvancedMode] = React.useState(false);
    const [theme, setTheme] = React.useState<string | undefined>("light");
    const [bio, setBio] = React.useState("Click to edit biography");
    const [quality, setQuality] = React.useState(75);
    const [plan, setPlan] = React.useState("basic");
    const onNameChanged: React.ComponentProps<typeof InputGroup>["onChange"] = e => {
      action("Name changed")(e.target.value);
      setNameValue(e.target.value);
    };
    const onAgeChanged: React.ComponentProps<typeof NumericInput>["onChange"] = value => {
      action("Age changed")(value);
      setAgeValue(value);
    };
    const onSubscribedChanged: React.ComponentProps<typeof Checkbox>["onChange"] = e => {
      action("Subscribe changed")(e.target.checked);
      setSubscribed(e.target.checked);
    };
    const onPlanChanged: React.ComponentProps<typeof Radio>["onChange"] = e => {
      action("Plan changed")(e.target.value);
      setPlan(e.target.value);
    };
    const onAdvancedModeChanged: React.ComponentProps<typeof Switch>["onChange"] = e => {
      action("Advanced mode changed")(e.target.checked);
      setAdvancedMode(e.target.checked);
    };
    const onThemeChanged: React.ComponentProps<typeof Select>["onChange"] = value => {
      action("Theme changed")(value);
      setTheme(value);
    };
    const onBioChanged: React.ComponentProps<typeof EditableText>["onChange"] = value => {
      action("Bio changed")(value);
      setBio(value);
    };
    const onQualityChanged: React.ComponentProps<typeof Slider>["onChange"] = value => {
      action("Quality changed")(value);
      setQuality(value);
    };
    return <div style={{
      maxWidth: 480
    }}>
        <FormGroup label="Name" labelFor="fg-name" inline={inline}>
          <InputGroup id="fg-name" value={nameValue} onChange={onNameChanged} />
        </FormGroup>

        <FormGroup label="Age" inline={inline}>
          <NumericInput min={0} max={120} value={ageValue} onChange={onAgeChanged} />
        </FormGroup>

        <FormGroup label="Theme" labelFor="fg-theme" inline={inline}>
          <Select id="fg-theme" value={theme} onChange={onThemeChanged} items={[{
          value: "light",
          label: "Light"
        }, {
          value: "dark",
          label: "Dark"
        }, {
          value: "contrast",
          label: "High Contrast"
        }]} />
        </FormGroup>

        <FormGroup label="Plan" inline={inline}>
          <Radio name="plan" value="basic" label="Basic" checked={plan === "basic"} onChange={onPlanChanged} />
          <Radio name="plan" value="pro" label="Pro" checked={plan === "pro"} onChange={onPlanChanged} />
        </FormGroup>

        <FormGroup label="Subscribe" labelFor="fg-subscribe" inline={inline}>
          <Checkbox id="fg-subscribe" checked={subscribed} onChange={onSubscribedChanged} label="Subscribe to newsletter" />
        </FormGroup>

        <FormGroup label="Advanced mode" inline={inline}>
          <Switch checked={advancedMode} onChange={onAdvancedModeChanged} label="Enable advanced features" />
        </FormGroup>

        <FormGroup label="Attachment" inline={inline}>
          <FileInput text="No file chosen" buttonText="Select file" onInputChange={action("Attachment changed")} />
        </FormGroup>

        <FormGroup label="Biography" inline={inline}>
          <EditableText value={bio} onChange={onBioChanged} />
        </FormGroup>

        <FormGroup label="Quality" inline={inline}>
          <Slider min={0} max={100} stepSize={5} labelStepSize={20} value={quality} onChange={onQualityChanged} />
        </FormGroup>
      </div>;
  },
  name: "FormGroup with common fields"
}`,...G.parameters?.docs?.source}}};var K=`_Heading._Text._Button._ButtonVariants._Radio._Slider._Collapsible._Callout._Checkbox._Card._Icon._InputGroup._InputGroupWithRightElement._NonIdealState._NonIdealStateWithAction._NumericInput._Switch._Select._SelectWithPlaceholder._Spinner._ElementGroup._Toaster._Dialog._FileInput._EditableText._MenuComponent._TabSet._Popover._Drawer._HtmlTable._DialogComposition._FormGroupWithCommonFields`.split(`.`);export{g as _Button,_ as _ButtonVariants,x as _Callout,C as _Card,S as _Checkbox,b as _Collapsible,I as _Dialog,W as _DialogComposition,H as _Drawer,R as _EditableText,P as _ElementGroup,L as _FileInput,G as _FormGroupWithCommonFields,m as _Heading,U as _HtmlTable,w as _Icon,T as _InputGroup,E as _InputGroupWithRightElement,z as _MenuComponent,D as _NonIdealState,O as _NonIdealStateWithAction,k as _NumericInput,V as _Popover,v as _Radio,j as _Select,M as _SelectWithPlaceholder,y as _Slider,N as _Spinner,A as _Switch,B as _TabSet,h as _Text,F as _Toaster,K as __namedExportsOrder,p as default};