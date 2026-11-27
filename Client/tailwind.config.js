const hsl = (v) => `hsl(var(--${v}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1.5rem", screens: { "2xl": "1200px" } },
    extend: {
      fontFamily: {
        sans: ["Geist", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["'Geist Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      fontSize: {
        "2xs": ["11px", { lineHeight: "16px" }],
        xs: ["12px", { lineHeight: "16px" }],
        sm: ["13px", { lineHeight: "20px" }],
        base: ["14px", { lineHeight: "22px" }],
      },
      colors: {
        border: hsl("border"),
        "border-strong": hsl("border-strong"),
        input: hsl("input"),
        ring: hsl("ring"),
        background: hsl("background"),
        foreground: hsl("foreground"),
        primary: { DEFAULT: hsl("primary"), foreground: hsl("primary-foreground") },
        brand: {
          DEFAULT: hsl("brand"),
          foreground: hsl("brand-foreground"),
          soft: hsl("brand-soft"),
        },
        muted: { DEFAULT: hsl("muted"), foreground: hsl("muted-foreground") },
        accent: { DEFAULT: hsl("muted"), foreground: hsl("foreground") },
        card: { DEFAULT: hsl("card"), foreground: hsl("foreground") },
        success: { DEFAULT: hsl("success"), soft: hsl("success-soft") },
        warning: { DEFAULT: hsl("warning"), soft: hsl("warning-soft") },
        destructive: {
          DEFAULT: hsl("destructive"),
          foreground: "#fff",
          soft: hsl("destructive-soft"),
        },
      },
      borderRadius: {
        xl: "14px",
        lg: "10px",
        md: "8px",
        sm: "6px",
      },
      boxShadow: {
        xs: "0 1px 2px 0 hsl(var(--shadow) / 0.05)",
        card: "0 1px 2px 0 hsl(var(--shadow) / 0.04), 0 0 0 1px hsl(var(--border))",
        elevated:
          "0 0 0 1px hsl(var(--border)), 0 4px 8px -2px hsl(var(--shadow) / 0.06), 0 16px 32px -8px hsl(var(--shadow) / 0.12)",
        button: "inset 0 1px 0 0 hsl(0 0% 100% / 0.12), 0 1px 2px 0 hsl(var(--shadow) / 0.2)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "slide-in-right": {
          from: { opacity: "0", transform: "translateX(12px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        ping: { "75%, 100%": { transform: "scale(2.2)", opacity: "0" } },
        shimmer: { from: { backgroundPosition: "200% 0" }, to: { backgroundPosition: "-200% 0" } },
        flash: {
          "0%": { backgroundColor: "hsl(var(--brand) / 0.10)" },
          "100%": { backgroundColor: "transparent" },
        },
        "fade-down": {
          from: { opacity: "0", transform: "translateY(-6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "word-in": {
          from: { opacity: "0", transform: "translateY(60%)", filter: "blur(6px)" },
          to: { opacity: "1", transform: "translateY(0)", filter: "blur(0)" },
        },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        blink: { "0%, 49%": { opacity: "1" }, "50%, 100%": { opacity: "0" } },
        shine: { from: { backgroundPosition: "200% 0" }, to: { backgroundPosition: "-200% 0" } },
        packet: {
          "0%": { left: "0%", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { left: "100%", opacity: "0" },
        },
        progress: { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
        pop: {
          "0%": { opacity: "0", transform: "translateY(4px) scale(0.9)" },
          "60%": { opacity: "1", transform: "translateY(-2px) scale(1.04)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        "fade-in": "fade-in 200ms ease-out both",
        "fade-up": "fade-up 320ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "scale-in": "scale-in 160ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "slide-in-right": "slide-in-right 240ms cubic-bezier(0.16, 1, 0.3, 1) both",
        ping: "ping 1.6s cubic-bezier(0, 0, 0.2, 1) infinite",
        shimmer: "shimmer 1.6s linear infinite",
        flash: "flash 1.2s ease-out",
        "fade-down": "fade-down 220ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "word-in": "word-in 600ms cubic-bezier(0.16, 1, 0.3, 1) both",
        marquee: "marquee 40s linear infinite",
        float: "float 6s ease-in-out infinite",
        blink: "blink 1s step-end infinite",
        shine: "shine 4s linear infinite",
        packet: "packet 2.4s cubic-bezier(0.45, 0, 0.55, 1) infinite",
        progress: "progress linear both",
        pop: "pop 420ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "spin-slow": "spin-slow 12s linear infinite",
      },
      transitionTimingFunction: { "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)" },
    },
  },
  plugins: [],
};
