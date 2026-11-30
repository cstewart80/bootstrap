/* @ds-bundle: {"format":4,"namespace":"GWIGLDesignSystem_36ae90","components":[{"name":"CharterHeading","sourcePath":"components/brand/CharterHeading.jsx"},{"name":"Logo","sourcePath":"components/brand/Logo.jsx"},{"name":"MetaLine","sourcePath":"components/brand/MetaLine.jsx"},{"name":"PrideRule","sourcePath":"components/brand/PrideRule.jsx"},{"name":"Badge","sourcePath":"components/core/Badge.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"Icon","sourcePath":"components/core/Icon.jsx"},{"name":"IconButton","sourcePath":"components/core/IconButton.jsx"},{"name":"Tag","sourcePath":"components/core/Tag.jsx"},{"name":"Checkbox","sourcePath":"components/forms/Checkbox.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Radio","sourcePath":"components/forms/Radio.jsx"},{"name":"Select","sourcePath":"components/forms/Select.jsx"},{"name":"Switch","sourcePath":"components/forms/Switch.jsx"},{"name":"Tabs","sourcePath":"components/navigation/Tabs.jsx"},{"name":"Card","sourcePath":"components/surfaces/Card.jsx"},{"name":"Dialog","sourcePath":"components/surfaces/Dialog.jsx"},{"name":"Toast","sourcePath":"components/surfaces/Toast.jsx"},{"name":"Tooltip","sourcePath":"components/surfaces/Tooltip.jsx"}],"sourceHashes":{"components/brand/CharterHeading.jsx":"0617a0b142d9","components/brand/Logo.jsx":"9612433fd69d","components/brand/MetaLine.jsx":"ecfc59b1a84b","components/brand/PrideRule.jsx":"500a925f698d","components/core/Badge.jsx":"4809f0c8a8f6","components/core/Button.jsx":"e19b505e7cc0","components/core/Icon.jsx":"137de183d80a","components/core/IconButton.jsx":"4babb92495dd","components/core/Tag.jsx":"6970edbc85ff","components/forms/Checkbox.jsx":"841aa6adbacb","components/forms/Input.jsx":"472222fbd27a","components/forms/Radio.jsx":"7a101f61127d","components/forms/Select.jsx":"ff921c553973","components/forms/Switch.jsx":"ae4d322a01b3","components/navigation/Tabs.jsx":"83f7dfc213f2","components/surfaces/Card.jsx":"4720fa58fd1a","components/surfaces/Dialog.jsx":"6a084862a4ab","components/surfaces/Toast.jsx":"280ebd217e96","components/surfaces/Tooltip.jsx":"6438d58aee2b","ui_kits/league-site/CharterPage.jsx":"78ac02836780","ui_kits/league-site/PledgePage.jsx":"7ab84e6cc9bf","ui_kits/league-site/SiteChrome.jsx":"74b9f36f1088"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.GWIGLDesignSystem_36ae90 = window.GWIGLDesignSystem_36ae90 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/brand/CharterHeading.jsx
try { (() => {
function CharterHeading({
  level = 2,
  marker = true,
  gold,
  children,
  style
}) {
  if (level === 1) return /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      font: 'var(--type-charter-h1)',
      color: 'var(--fg-gold)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-caps)',
      textAlign: 'center',
      textWrap: 'balance',
      ...style
    }
  }, children);
  const Tag = level === 3 ? 'h3' : 'h2';
  return /*#__PURE__*/React.createElement(Tag, {
    style: {
      margin: 0,
      display: 'flex',
      alignItems: 'baseline',
      gap: 10,
      font: level === 3 ? 'var(--type-h3)' : 'var(--type-h2)',
      color: gold ? 'var(--fg-gold)' : 'var(--fg-1)',
      ...style
    }
  }, marker && /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      color: 'var(--neon-magenta)',
      fontSize: '.7em',
      textShadow: '0 0 8px var(--neon-magenta)'
    }
  }, "\u25A0"), children);
}
Object.assign(__ds_scope, { CharterHeading });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/brand/CharterHeading.jsx", error: String((e && e.message) || e) }); }

// components/brand/Logo.jsx
try { (() => {
const SRC = {
  full: 'gwigl-logo.png',
  emblem: 'gwigl-emblem-crop.png',
  wordmark: 'gwigl-wordmark-crop.png'
};
function Logo({
  variant = 'full',
  size = 160,
  base = 'assets/',
  alt = 'Golden Wingers Intergalactic League',
  style
}) {
  const ratio = variant === 'wordmark' ? 190 / 760 : 1;
  return /*#__PURE__*/React.createElement("img", {
    src: base + SRC[variant],
    alt: alt,
    width: size,
    height: Math.round(size * ratio),
    style: {
      display: 'block',
      borderRadius: variant === 'full' ? 'var(--radius-sm)' : 4,
      objectFit: 'cover',
      ...style
    }
  });
}
Object.assign(__ds_scope, { Logo });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/brand/Logo.jsx", error: String((e && e.message) || e) }); }

// components/brand/MetaLine.jsx
try { (() => {
function MetaLine({
  children,
  align = 'center',
  color,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-meta)',
      letterSpacing: 'var(--tracking-meta)',
      textTransform: 'uppercase',
      color: color || 'var(--text-meta)',
      textAlign: align,
      ...style
    }
  }, children);
}
Object.assign(__ds_scope, { MetaLine });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/brand/MetaLine.jsx", error: String((e && e.message) || e) }); }

// components/brand/PrideRule.jsx
try { (() => {
function PrideRule({
  short,
  width = 180,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    role: "presentation",
    style: {
      height: short ? 'var(--rule-pride-short)' : 'var(--rule-pride)',
      width: short ? width : '100%',
      margin: short ? '0 auto' : 0,
      background: 'var(--gradient-pride)',
      ...style
    }
  });
}
Object.assign(__ds_scope, { PrideRule });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/brand/PrideRule.jsx", error: String((e && e.message) || e) }); }

// components/core/Badge.jsx
try { (() => {
const TONES = {
  magenta: ['rgba(240,60,240,.16)', 'var(--neon-magenta-soft)', 'var(--neon-magenta)'],
  blue: ['rgba(42,27,255,.22)', '#B9B3FF', 'var(--electric-blue)'],
  gold: ['rgba(245,197,24,.14)', 'var(--league-gold)', 'var(--league-gold-deep)'],
  success: ['rgba(59,209,111,.14)', 'var(--success)', 'var(--success)'],
  danger: ['rgba(255,77,109,.14)', 'var(--danger)', 'var(--danger)'],
  neutral: ['var(--cosmos-800)', 'var(--fg-2)', 'var(--cosmos-600)']
};
function Badge({
  tone = 'magenta',
  dot,
  children,
  style
}) {
  const [bg, fg, bd] = TONES[tone] || TONES.magenta;
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      height: 22,
      padding: '0 9px',
      borderRadius: 'var(--radius-pill)',
      background: bg,
      color: fg,
      border: '1px solid ' + bd,
      font: '700 11px/1 var(--font-mono)',
      letterSpacing: '.1em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      ...style
    }
  }, dot && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: 3,
      background: fg,
      boxShadow: '0 0 6px ' + fg
    }
  }), children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Badge.jsx", error: String((e && e.message) || e) }); }

// components/core/Icon.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const BASE = 'https://unpkg.com/lucide-static@0.452.0/icons/';
function Icon({
  name,
  size = 20,
  color = 'currentColor',
  style,
  ...rest
}) {
  const url = `url(${BASE}${name}.svg)`;
  return /*#__PURE__*/React.createElement("span", _extends({
    "aria-hidden": "true"
  }, rest, {
    style: {
      display: 'inline-block',
      flex: 'none',
      width: size,
      height: size,
      background: color,
      WebkitMask: `${url} center/contain no-repeat`,
      mask: `${url} center/contain no-repeat`,
      ...style
    }
  }));
}
Object.assign(__ds_scope, { Icon });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Icon.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const {
  useState
} = React;
const SIZES = {
  sm: {
    h: 32,
    px: 14,
    fs: 13,
    ic: 14
  },
  md: {
    h: 42,
    px: 20,
    fs: 15,
    ic: 16
  },
  lg: {
    h: 54,
    px: 28,
    fs: 17,
    ic: 18
  }
};
function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  disabled,
  fullWidth,
  children,
  style,
  ...rest
}) {
  const [hover, setHover] = useState(false);
  const [press, setPress] = useState(false);
  const s = SIZES[size] || SIZES.md;
  const on = hover && !disabled;
  const v = {
    primary: {
      background: on ? 'var(--action-primary-hover)' : 'var(--neon-magenta)',
      color: 'var(--fg-on-neon)',
      border: '2px solid transparent',
      boxShadow: on ? 'var(--glow-magenta-strong)' : 'var(--glow-magenta)'
    },
    secondary: {
      background: on ? 'rgba(240,60,240,.12)' : 'transparent',
      color: 'var(--neon-magenta-soft)',
      border: '2px solid var(--neon-magenta)',
      boxShadow: on ? 'var(--glow-magenta)' : 'none'
    },
    glass: {
      background: 'var(--gradient-glass)',
      color: 'var(--fg-1)',
      border: '2px solid ' + (on ? 'var(--neon-magenta)' : 'rgba(240,176,240,.55)'),
      boxShadow: 'var(--glass-highlight)' + (on ? ',var(--glow-blue)' : '')
    },
    gold: {
      background: on ? '#FFD43B' : 'var(--league-gold)',
      color: 'var(--fg-on-neon)',
      border: '2px solid transparent',
      boxShadow: on ? 'var(--glow-gold)' : 'none'
    },
    ghost: {
      background: on ? 'rgba(255,255,255,.06)' : 'transparent',
      color: 'var(--fg-1)',
      border: '2px solid transparent',
      boxShadow: 'none'
    }
  }[variant];
  return /*#__PURE__*/React.createElement("button", _extends({
    disabled: disabled,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setPress(false);
    },
    onMouseDown: () => setPress(true),
    onMouseUp: () => setPress(false)
  }, rest, {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      height: s.h,
      padding: `0 ${s.px}px`,
      width: fullWidth ? '100%' : undefined,
      borderRadius: 'var(--radius-pill)',
      font: `700 ${s.fs}px/1 var(--font-sans)`,
      letterSpacing: '.02em',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .4 : 1,
      transform: press && !disabled ? 'scale(.97)' : 'none',
      transition: 'box-shadow var(--dur-base) var(--ease-glow), background var(--dur-base), transform var(--dur-fast)',
      ...v,
      ...style
    }
  }), icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: s.ic
  }), children, iconRight && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: iconRight,
    size: s.ic
  }));
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const {
  useState
} = React;
function IconButton({
  icon,
  label,
  variant = 'outline',
  size = 40,
  disabled,
  style,
  ...rest
}) {
  const [hover, setHover] = useState(false);
  const on = hover && !disabled;
  const v = {
    outline: {
      background: on ? 'rgba(240,60,240,.12)' : 'transparent',
      border: '2px solid var(--neon-magenta)',
      color: 'var(--neon-magenta-soft)',
      boxShadow: on ? 'var(--glow-magenta)' : 'none'
    },
    solid: {
      background: 'var(--neon-magenta)',
      border: '2px solid transparent',
      color: 'var(--fg-on-neon)',
      boxShadow: on ? 'var(--glow-magenta-strong)' : 'var(--glow-magenta)'
    },
    ghost: {
      background: on ? 'rgba(255,255,255,.08)' : 'transparent',
      border: '2px solid transparent',
      color: 'var(--fg-2)',
      boxShadow: 'none'
    }
  }[variant];
  return /*#__PURE__*/React.createElement("button", _extends({
    "aria-label": label,
    title: label,
    disabled: disabled,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false)
  }, rest, {
    style: {
      width: size,
      height: size,
      borderRadius: 'var(--radius-pill)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .4 : 1,
      transition: 'all var(--dur-base) var(--ease-glow)',
      ...v,
      ...style
    }
  }), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: Math.round(size * .45)
  }));
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/core/Tag.jsx
try { (() => {
const {
  useState
} = React;
function Tag({
  selected,
  onRemove,
  onClick,
  children,
  style
}) {
  const [hover, setHover] = useState(false);
  return /*#__PURE__*/React.createElement("span", {
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      height: 30,
      padding: '0 12px',
      borderRadius: 'var(--radius-pill)',
      cursor: onClick ? 'pointer' : 'default',
      background: selected ? 'var(--neon-magenta)' : hover && onClick ? 'var(--cosmos-700)' : 'var(--cosmos-800)',
      color: selected ? 'var(--fg-on-neon)' : 'var(--fg-2)',
      border: '1px solid ' + (selected ? 'var(--neon-magenta)' : 'var(--cosmos-600)'),
      boxShadow: selected ? 'var(--glow-magenta)' : 'none',
      font: '500 13px/1 var(--font-sans)',
      transition: 'all var(--dur-base)',
      ...style
    }
  }, children, onRemove && /*#__PURE__*/React.createElement("span", {
    role: "button",
    "aria-label": "Remove",
    onClick: e => {
      e.stopPropagation();
      onRemove();
    },
    style: {
      display: 'inline-flex',
      cursor: 'pointer',
      opacity: .8
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "x",
    size: 14
  })));
}
Object.assign(__ds_scope, { Tag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Tag.jsx", error: String((e && e.message) || e) }); }

// components/forms/Checkbox.jsx
try { (() => {
function Checkbox({
  checked,
  onChange,
  label,
  disabled,
  style
}) {
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: 'inline-flex',
      alignItems: 'flex-start',
      gap: 12,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .45 : 1,
      color: 'var(--fg-2)',
      font: '400 15px/1.45 var(--font-sans)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: !!checked,
    disabled: disabled,
    onChange: e => onChange && onChange(e.target.checked),
    style: {
      position: 'absolute',
      opacity: 0,
      width: 0,
      height: 0
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 'none',
      width: 22,
      height: 22,
      marginTop: 0,
      borderRadius: 'var(--radius-sm)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '2px solid var(--neon-magenta)',
      background: checked ? 'var(--neon-magenta)' : 'transparent',
      boxShadow: checked ? 'var(--glow-magenta)' : 'none',
      color: 'var(--fg-on-neon)',
      transition: 'all var(--dur-base)'
    }
  }, checked && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "check",
    size: 14
  })), label && /*#__PURE__*/React.createElement("span", null, label));
}
Object.assign(__ds_scope, { Checkbox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Checkbox.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const {
  useState
} = React;
const label = {
  font: '700 12px/1 var(--font-mono)',
  letterSpacing: '.12em',
  textTransform: 'uppercase',
  color: 'var(--text-meta)'
};
function Input({
  label: lbl,
  hint,
  error,
  disabled,
  style,
  inputStyle,
  ...rest
}) {
  const [focus, setFocus] = useState(false);
  const bd = error ? 'var(--danger)' : focus ? 'var(--neon-magenta)' : 'var(--cosmos-600)';
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      opacity: disabled ? .45 : 1,
      ...style
    }
  }, lbl && /*#__PURE__*/React.createElement("span", {
    style: label
  }, lbl), /*#__PURE__*/React.createElement("input", _extends({
    disabled: disabled,
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false)
  }, rest, {
    style: {
      height: 44,
      padding: '0 14px',
      borderRadius: 'var(--radius-md)',
      background: 'var(--surface-input)',
      border: '2px solid ' + bd,
      boxShadow: focus && !error ? 'var(--glow-magenta)' : 'none',
      color: 'var(--fg-1)',
      font: '400 15px var(--font-sans)',
      outline: 'none',
      transition: 'all var(--dur-base)',
      ...inputStyle
    }
  })), (error || hint) && /*#__PURE__*/React.createElement("span", {
    style: {
      font: '400 13px var(--font-sans)',
      color: error ? 'var(--danger)' : 'var(--fg-3)'
    }
  }, error || hint));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/Radio.jsx
try { (() => {
function Radio({
  checked,
  onChange,
  label,
  name,
  value,
  disabled,
  style
}) {
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .45 : 1,
      color: 'var(--fg-2)',
      font: '400 15px/1.45 var(--font-sans)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "radio",
    name: name,
    value: value,
    checked: !!checked,
    disabled: disabled,
    onChange: () => onChange && onChange(value),
    style: {
      position: 'absolute',
      opacity: 0,
      width: 0,
      height: 0
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 'none',
      width: 22,
      height: 22,
      borderRadius: '50%',
      border: '2px solid var(--neon-magenta)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: checked ? 'var(--glow-magenta)' : 'none'
    }
  }, checked && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: 'var(--neon-magenta)'
    }
  })), label && /*#__PURE__*/React.createElement("span", null, label));
}
Object.assign(__ds_scope, { Radio });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Radio.jsx", error: String((e && e.message) || e) }); }

// components/forms/Select.jsx
try { (() => {
const {
  useState
} = React;
const label = {
  font: '700 12px/1 var(--font-mono)',
  letterSpacing: '.12em',
  textTransform: 'uppercase',
  color: 'var(--text-meta)'
};
function Select({
  label: lbl,
  options = [],
  value,
  onChange,
  placeholder,
  disabled,
  style
}) {
  const [focus, setFocus] = useState(false);
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      opacity: disabled ? .45 : 1,
      ...style
    }
  }, lbl && /*#__PURE__*/React.createElement("span", {
    style: label
  }, lbl), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'relative',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement("select", {
    disabled: disabled,
    value: value,
    onChange: e => onChange && onChange(e.target.value),
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false),
    style: {
      appearance: 'none',
      width: '100%',
      height: 44,
      padding: '0 40px 0 14px',
      borderRadius: 'var(--radius-md)',
      background: 'var(--surface-input)',
      border: '2px solid ' + (focus ? 'var(--neon-magenta)' : 'var(--cosmos-600)'),
      boxShadow: focus ? 'var(--glow-magenta)' : 'none',
      color: 'var(--fg-1)',
      font: '400 15px var(--font-sans)',
      outline: 'none'
    }
  }, placeholder && /*#__PURE__*/React.createElement("option", {
    value: ""
  }, placeholder), options.map(o => typeof o === 'string' ? /*#__PURE__*/React.createElement("option", {
    key: o,
    value: o
  }, o) : /*#__PURE__*/React.createElement("option", {
    key: o.value,
    value: o.value
  }, o.label))), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevron-down",
    size: 18,
    color: "var(--neon-magenta-soft)",
    style: {
      position: 'absolute',
      right: 14,
      top: 13,
      pointerEvents: 'none'
    }
  })));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Select.jsx", error: String((e && e.message) || e) }); }

// components/forms/Switch.jsx
try { (() => {
function Switch({
  checked,
  onChange,
  label,
  disabled,
  style
}) {
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .45 : 1,
      color: 'var(--fg-2)',
      font: '400 15px var(--font-sans)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    role: "switch",
    "aria-checked": !!checked,
    disabled: disabled,
    onClick: () => onChange && onChange(!checked),
    style: {
      position: 'relative',
      width: 46,
      height: 26,
      borderRadius: 13,
      padding: 0,
      cursor: 'inherit',
      border: '2px solid ' + (checked ? 'var(--neon-magenta)' : 'var(--cosmos-600)'),
      background: checked ? 'rgba(240,60,240,.25)' : 'var(--surface-input)',
      boxShadow: checked ? 'var(--glow-magenta)' : 'none',
      transition: 'all var(--dur-base) var(--ease-out)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: 2,
      left: checked ? 22 : 2,
      width: 18,
      height: 18,
      borderRadius: 9,
      background: checked ? 'var(--neon-magenta)' : 'var(--fg-3)',
      transition: 'left var(--dur-base) var(--ease-out)'
    }
  })), label && /*#__PURE__*/React.createElement("span", null, label));
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Switch.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Tabs.jsx
try { (() => {
function Tabs({
  items = [],
  value,
  onChange,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    role: "tablist",
    style: {
      display: 'flex',
      gap: 4,
      borderBottom: '1px solid var(--border-subtle)',
      overflowX: 'auto',
      ...style
    }
  }, items.map(it => {
    const id = typeof it === 'string' ? it : it.value;
    const lbl = typeof it === 'string' ? it : it.label;
    const on = id === value;
    return /*#__PURE__*/React.createElement("button", {
      key: id,
      role: "tab",
      "aria-selected": on,
      onClick: () => onChange && onChange(id),
      style: {
        position: 'relative',
        background: 'none',
        border: 'none',
        padding: '12px 16px',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        font: (on ? '700' : '500') + ' 15px/1 var(--font-sans)',
        color: on ? 'var(--fg-1)' : 'var(--fg-3)',
        textShadow: on ? 'var(--glow-text-magenta)' : 'none',
        transition: 'color var(--dur-base)'
      }
    }, lbl, /*#__PURE__*/React.createElement("span", {
      style: {
        position: 'absolute',
        left: 8,
        right: 8,
        bottom: -1,
        height: 3,
        borderRadius: 2,
        background: on ? 'var(--neon-magenta)' : 'transparent',
        boxShadow: on ? '0 0 10px var(--neon-magenta)' : 'none'
      }
    }));
  }));
}
Object.assign(__ds_scope, { Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Tabs.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const {
  useState
} = React;
function Card({
  variant = 'default',
  interactive,
  padding = 24,
  children,
  style,
  ...rest
}) {
  const [hover, setHover] = useState(false);
  const on = interactive && hover;
  const v = {
    default: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      boxShadow: on ? 'var(--glow-magenta)' : 'var(--shadow-card)'
    },
    neon: {
      background: 'var(--surface-cosmic)',
      border: '2px solid var(--neon-magenta)',
      boxShadow: on ? 'var(--glow-magenta-strong)' : 'var(--glow-magenta)'
    },
    nebula: {
      background: 'var(--gradient-nebula)',
      border: '1px solid var(--cosmos-600)',
      boxShadow: on ? 'var(--glow-blue)' : 'var(--shadow-card)'
    },
    charter: {
      background: 'var(--void)',
      border: 'none',
      borderRadius: 0,
      boxShadow: 'none'
    }
  }[variant];
  return /*#__PURE__*/React.createElement("div", _extends({
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false)
  }, rest, {
    style: {
      borderRadius: 'var(--radius-lg)',
      padding,
      color: 'var(--text-body)',
      cursor: interactive ? 'pointer' : undefined,
      transform: on ? 'translateY(-2px)' : 'none',
      transition: 'box-shadow var(--dur-base) var(--ease-glow), transform var(--dur-base) var(--ease-out)',
      ...v,
      ...style
    }
  }), children);
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Card.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Dialog.jsx
try { (() => {
function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  width = 480
}) {
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    onClick: onClose,
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      background: 'var(--surface-overlay)',
      backdropFilter: 'blur(var(--blur-overlay))',
      WebkitBackdropFilter: 'blur(var(--blur-overlay))',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24
    }
  }, /*#__PURE__*/React.createElement("div", {
    role: "dialog",
    "aria-modal": "true",
    onClick: e => e.stopPropagation(),
    style: {
      width: '100%',
      maxWidth: width,
      background: 'var(--surface-cosmic)',
      border: '2px solid var(--neon-magenta)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--glow-magenta), var(--shadow-pop)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: 4,
      background: 'var(--gradient-pride)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
      padding: '20px 20px 0 24px'
    }
  }, /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      font: 'var(--type-h3)',
      color: 'var(--fg-1)'
    }
  }, title), onClose && /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    icon: "x",
    label: "Close",
    variant: "ghost",
    size: 36,
    onClick: onClose
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 24px 24px',
      font: 'var(--type-body)',
      color: 'var(--text-body)'
    }
  }, children), footer && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 12,
      padding: '16px 24px',
      borderTop: '1px solid var(--border-subtle)'
    }
  }, footer)));
}
Object.assign(__ds_scope, { Dialog });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Dialog.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Toast.jsx
try { (() => {
const T = {
  success: ['check-circle-2', 'var(--success)'],
  info: ['sparkles', 'var(--neon-magenta)'],
  warning: ['alert-triangle', 'var(--league-gold)'],
  danger: ['octagon-alert', 'var(--danger)']
};
function Toast({
  tone = 'info',
  title,
  children,
  onClose,
  style
}) {
  const [ic, c] = T[tone] || T.info;
  return /*#__PURE__*/React.createElement("div", {
    role: "status",
    style: {
      display: 'flex',
      gap: 12,
      alignItems: 'flex-start',
      width: 360,
      maxWidth: '100%',
      padding: '14px 14px 14px 16px',
      background: 'var(--surface-raised)',
      border: '1px solid var(--cosmos-600)',
      borderRadius: 'var(--radius-md)',
      boxShadow: '0 0 0 1px ' + c + ', 0 0 18px -4px ' + c + ', var(--shadow-pop)',
      ...style
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: ic,
    size: 20,
    color: c,
    style: {
      marginTop: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, title && /*#__PURE__*/React.createElement("div", {
    style: {
      font: '700 15px/1.3 var(--font-sans)',
      color: 'var(--fg-1)'
    }
  }, title), children && /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 14px/1.45 var(--font-sans)',
      color: 'var(--fg-2)',
      marginTop: 2
    }
  }, children)), onClose && /*#__PURE__*/React.createElement("span", {
    role: "button",
    "aria-label": "Dismiss",
    onClick: onClose,
    style: {
      cursor: 'pointer',
      color: 'var(--fg-3)'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "x",
    size: 16
  })));
}
Object.assign(__ds_scope, { Toast });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Toast.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Tooltip.jsx
try { (() => {
const {
  useState
} = React;
function Tooltip({
  content,
  placement = 'top',
  children
}) {
  const [show, setShow] = useState(false);
  const pos = placement === 'bottom' ? {
    top: '100%',
    marginTop: 8
  } : {
    bottom: '100%',
    marginBottom: 8
  };
  return /*#__PURE__*/React.createElement("span", {
    onMouseEnter: () => setShow(true),
    onMouseLeave: () => setShow(false),
    onFocus: () => setShow(true),
    onBlur: () => setShow(false),
    style: {
      position: 'relative',
      display: 'inline-flex'
    }
  }, children, /*#__PURE__*/React.createElement("span", {
    role: "tooltip",
    style: {
      position: 'absolute',
      left: '50%',
      transform: 'translateX(-50%)',
      ...pos,
      whiteSpace: 'nowrap',
      padding: '6px 10px',
      borderRadius: 'var(--radius-sm)',
      background: 'var(--cosmos-950)',
      border: '1px solid var(--neon-magenta)',
      boxShadow: 'var(--glow-magenta)',
      color: 'var(--fg-1)',
      font: '400 12px/1.3 var(--font-mono)',
      letterSpacing: '.04em',
      pointerEvents: 'none',
      opacity: show ? 1 : 0,
      transition: 'opacity var(--dur-fast)',
      zIndex: 50
    }
  }, content));
}
Object.assign(__ds_scope, { Tooltip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Tooltip.jsx", error: String((e && e.message) || e) }); }

// ui_kits/league-site/CharterPage.jsx
try { (() => {
const {
  CharterHeading,
  PrideRule,
  MetaLine,
  Badge,
  Card,
  Button
} = window.GWIGLDesignSystem_36ae90;
const SECTIONS = [['Purpose and Mission', null, ['Preserve and celebrate legacies with heartfelt dedication.', 'Activate the creative energies of all beings, embracing limitless possibilities.', 'Engage with the multiverse through storytelling, bridging dimensions.', 'Uplift all members, ensuring no tea is unspilled, no vision unfulfilled, and no Slayton unvibrated.']], ['Membership', 'Membership in the League is open to all beings, transcending the limitations of time, space, and dimension. Whether from the distant past, the present moment, or a future yet to be written, all who join the Golden Wingers must pledge to:', ['Embrace the art of legacy-building with creativity and purpose.', 'Activate their inner Slayton to spread positivity and inspire greatness.', 'Support their fellow Wingers, lifting each other to new heights.'], 'The League welcomes dreamers, storytellers, and creators of all kinds. Its strength lies in diversity, fueled by the unique talents and perspectives of every member. Together, the League weaves a tapestry of creativity that binds the multiverse.'], ['Powers and Privileges', null, ['Unlimited access to intergalactic creativity and collaboration.', 'The ability to slay negativity with full-powered Slayton energy.', 'Invitations to cosmic events, such as intergalactic kikis and the Great Slay-Offs.']], ['Responsibilities', null, ['Create without limits.', 'Support fellow Wingers and uphold the universal mission.']], ['The Golden Path', 'The League’s sacred journey follows creativity, activates Slayton energy, and slays obstacles to universal greatness.', []]];
const P = {
  margin: 0,
  font: 'var(--type-body)',
  color: 'var(--fg-2)',
  textWrap: 'pretty'
};
function CharterPage({
  onJoin
}) {
  return /*#__PURE__*/React.createElement("main", null, /*#__PURE__*/React.createElement("section", {
    style: {
      position: 'relative',
      background: 'var(--gradient-nebula)',
      padding: '72px 24px 64px',
      textAlign: 'center',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 720,
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement(MetaLine, null, "The Cosmic Expanse"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 64px/1.05 var(--font-display)',
      color: 'var(--fg-1)',
      textShadow: 'var(--glow-text-magenta)'
    }
  }, "In Slay We Trust"), /*#__PURE__*/React.createElement("p", {
    style: {
      ...P,
      fontSize: 18,
      maxWidth: 560
    }
  }, "Legacies\u2014 Golden Wings: 50 Year Flight Path - Documentary"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(Button, {
    size: "lg",
    icon: "sparkles",
    onClick: onJoin
  }, "Join the League"), /*#__PURE__*/React.createElement(Button, {
    size: "lg",
    variant: "secondary",
    onClick: () => window.scrollTo({
      top: document.getElementById('charter').offsetTop - 80,
      behavior: 'smooth'
    })
  }, "Read the Charter")))), /*#__PURE__*/React.createElement("article", {
    id: "charter",
    style: {
      maxWidth: 720,
      margin: '0 auto',
      padding: '56px 24px 0',
      display: 'flex',
      flexDirection: 'column',
      gap: 28
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(CharterHeading, {
    level: 1
  }, "Golden Wingers Intergalactic League Charter"), /*#__PURE__*/React.createElement(PrideRule, {
    short: true
  }), /*#__PURE__*/React.createElement(Badge, {
    tone: "blue"
  }, "Version 1.0")), /*#__PURE__*/React.createElement("p", {
    style: P
  }, "The Golden Wingers Intergalactic League unites under the banner of creativity, legacy, and universal slayage. Its mission transcends time, space, and dimensions, aiming to leave a lasting mark on the multiverse."), /*#__PURE__*/React.createElement("p", {
    style: P
  }, "Through storytelling, the League preserves legacies, activates the creative energies of beings across galaxies, and uplifts its members. It is a journey fueled by purpose, imagination, and the boundless power of Slayton energy."), SECTIONS.map(([t, intro, items, outro]) => /*#__PURE__*/React.createElement("section", {
    key: t,
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(CharterHeading, null, t), intro && /*#__PURE__*/React.createElement("p", {
    style: P
  }, intro), items.length > 0 && /*#__PURE__*/React.createElement("ul", {
    style: {
      margin: 0,
      paddingLeft: 22,
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      color: 'var(--fg-2)'
    }
  }, items.map(i => /*#__PURE__*/React.createElement("li", {
    key: i,
    style: {
      font: 'var(--type-body)'
    }
  }, i))), outro && /*#__PURE__*/React.createElement("p", {
    style: P
  }, outro))), /*#__PURE__*/React.createElement(Card, {
    variant: "neon",
    padding: 24,
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '700 14px var(--font-sans)',
      color: 'var(--fg-3)'
    }
  }, "Authored and Ratified by:"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-h3)',
      color: 'var(--fg-1)'
    }
  }, "Caleb Mills Stewart"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 14px var(--font-sans)',
      color: 'var(--fg-2)'
    }
  }, "Founder, Golden Wingers Intergalactic League")), /*#__PURE__*/React.createElement(Badge, {
    tone: "gold"
  }, "Founder"))));
}
Object.assign(window, {
  CharterPage
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/league-site/CharterPage.jsx", error: String((e && e.message) || e) }); }

// ui_kits/league-site/PledgePage.jsx
try { (() => {
const {
  CharterHeading,
  PrideRule,
  MetaLine,
  Input,
  Select,
  Checkbox,
  Tag,
  Button,
  Card,
  Dialog,
  Toast,
  Switch,
  Logo,
  Badge
} = window.GWIGLDesignSystem_36ae90;
const PLEDGES = ['Embrace the art of legacy-building with creativity and purpose.', 'Activate their inner Slayton to spread positivity and inspire greatness.', 'Support their fellow Wingers, lifting each other to new heights.'];
const KINDS = ['Dreamer', 'Storyteller', 'Creator'];
function PledgePage({
  onDone
}) {
  const [name, setName] = React.useState('');
  const [era, setEra] = React.useState('Present moment');
  const [kinds, setKinds] = React.useState(['Storyteller']);
  const [ok, setOk] = React.useState([false, false, false]);
  const [slay, setSlay] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const [err, setErr] = React.useState('');
  const all = ok.every(Boolean) && name.trim();
  const submit = () => {
    if (!name.trim()) {
      setErr('Every being needs a name.');
      return;
    }
    setErr('');
    setOpen(true);
  };
  return /*#__PURE__*/React.createElement("main", {
    style: {
      maxWidth: 1120,
      margin: '0 auto',
      padding: '56px 24px 0',
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)',
      gap: 40
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 24
    }
  }, /*#__PURE__*/React.createElement(MetaLine, {
    align: "left"
  }, "Membership"), /*#__PURE__*/React.createElement(CharterHeading, {
    level: 1,
    style: {
      textAlign: 'left'
    }
  }, "Take the Winger pledge"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      font: 'var(--type-body)',
      color: 'var(--fg-2)'
    }
  }, "Membership in the League is open to all beings, transcending the limitations of time, space, and dimension."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Being name",
    placeholder: "Your name in any dimension",
    value: name,
    onChange: e => setName(e.target.value),
    error: err
  }), /*#__PURE__*/React.createElement(Select, {
    label: "Origin era",
    value: era,
    onChange: setEra,
    options: ['Distant past', 'Present moment', 'Future yet to be written']
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '700 12px var(--font-mono)',
      letterSpacing: '.12em',
      textTransform: 'uppercase',
      color: 'var(--text-meta)'
    }
  }, "I am a"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, KINDS.map(k => /*#__PURE__*/React.createElement(Tag, {
    key: k,
    selected: kinds.includes(k),
    onClick: () => setKinds(s => s.includes(k) ? s.filter(x => x !== k) : [...s, k])
  }, k)))), /*#__PURE__*/React.createElement(Card, {
    padding: 20,
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(CharterHeading, {
    level: 3
  }, "I pledge to"), PLEDGES.map((p, i) => /*#__PURE__*/React.createElement(Checkbox, {
    key: i,
    checked: ok[i],
    onChange: v => setOk(o => o.map((x, j) => j === i ? v : x)),
    label: p
  }))), /*#__PURE__*/React.createElement(Switch, {
    checked: slay,
    onChange: setSlay,
    label: "Full-powered Slayton energy"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Button, {
    size: "lg",
    icon: "feather",
    disabled: !ok.every(Boolean),
    onClick: submit
  }, "Ratify my pledge"))), /*#__PURE__*/React.createElement("aside", {
    style: {
      position: 'sticky',
      top: 100,
      alignSelf: 'start'
    }
  }, /*#__PURE__*/React.createElement(Card, {
    variant: "neon",
    padding: 0,
    style: {
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/gwigl-logo.png",
    alt: "",
    style: {
      display: 'block',
      width: '100%',
      aspectRatio: '16/10',
      objectFit: 'cover',
      objectPosition: 'center 30%'
    }
  }), /*#__PURE__*/React.createElement(PrideRule, null), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 20,
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(MetaLine, {
    align: "left"
  }, "Winger ID \xB7 Preview"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 26px var(--font-display)',
      color: 'var(--fg-1)',
      textShadow: slay ? 'var(--glow-text-magenta)' : 'none'
    }
  }, name || 'Your name'), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "blue"
  }, era), kinds.map(k => /*#__PURE__*/React.createElement(Badge, {
    key: k
  }, k))), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 14px var(--font-sans)',
      color: 'var(--fg-3)'
    }
  }, ok.filter(Boolean).length, " of 3 pledges taken")))), /*#__PURE__*/React.createElement(Dialog, {
    open: open,
    onClose: () => setOpen(false),
    title: "Welcome to the League",
    footer: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: () => setOpen(false)
    }, "Back"), /*#__PURE__*/React.createElement(Button, {
      variant: "gold",
      onClick: () => {
        setOpen(false);
        onDone(name);
      }
    }, "Onward"))
  }, name, ", your pledge is ratified. Create without limits."));
}
Object.assign(window, {
  PledgePage
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/league-site/PledgePage.jsx", error: String((e && e.message) || e) }); }

// ui_kits/league-site/SiteChrome.jsx
try { (() => {
const {
  Logo,
  MetaLine,
  PrideRule,
  Button,
  Tabs
} = window.GWIGLDesignSystem_36ae90;
function SiteHeader({
  page,
  onNav
}) {
  return /*#__PURE__*/React.createElement("header", {
    style: {
      position: 'sticky',
      top: 0,
      zIndex: 20,
      background: 'rgba(0,0,0,.82)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1120,
      margin: '0 auto',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("a", {
    onClick: () => onNav('charter'),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      cursor: 'pointer',
      textDecoration: 'none'
    }
  }, /*#__PURE__*/React.createElement(Logo, {
    variant: "emblem",
    size: 40,
    base: "../../assets/"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '400 18px var(--font-display)',
      color: 'var(--fg-1)',
      letterSpacing: '.04em'
    }
  }, "GWIGL")), /*#__PURE__*/React.createElement(Tabs, {
    style: {
      borderBottom: 'none',
      flex: 1
    },
    value: page,
    onChange: onNav,
    items: [{
      value: 'charter',
      label: 'Charter'
    }, {
      value: 'pledge',
      label: 'Membership'
    }]
  }), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    icon: "sparkles",
    onClick: () => onNav('pledge')
  }, "Join the League")), /*#__PURE__*/React.createElement(PrideRule, null));
}
function SiteFooter() {
  return /*#__PURE__*/React.createElement("footer", {
    style: {
      maxWidth: 720,
      margin: '0 auto',
      padding: '48px 24px 40px',
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      justifyContent: 'center',
      font: '400 14px var(--font-sans)',
      color: 'var(--fg-2)'
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "#"
  }, "Terms of Use"), /*#__PURE__*/React.createElement("span", null, "|"), /*#__PURE__*/React.createElement("a", {
    href: "#"
  }, "Privacy Policy")), /*#__PURE__*/React.createElement(PrideRule, null), /*#__PURE__*/React.createElement(MetaLine, null, "In Slay We Trust \xB7 Generated by the Cosmic Expanse System"));
}
Object.assign(window, {
  SiteHeader,
  SiteFooter
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/league-site/SiteChrome.jsx", error: String((e && e.message) || e) }); }

__ds_ns.CharterHeading = __ds_scope.CharterHeading;

__ds_ns.Logo = __ds_scope.Logo;

__ds_ns.MetaLine = __ds_scope.MetaLine;

__ds_ns.PrideRule = __ds_scope.PrideRule;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Icon = __ds_scope.Icon;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Tag = __ds_scope.Tag;

__ds_ns.Checkbox = __ds_scope.Checkbox;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Radio = __ds_scope.Radio;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Tabs = __ds_scope.Tabs;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.Dialog = __ds_scope.Dialog;

__ds_ns.Toast = __ds_scope.Toast;

__ds_ns.Tooltip = __ds_scope.Tooltip;

})();
