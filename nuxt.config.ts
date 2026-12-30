import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-01-01",
  devtools: { enabled: false },
  vite: { plugins: [tailwindcss()] },
  css: ["~/assets/css/main.css"],
  app: {
    head: {
      htmlAttrs: { lang: "id", "data-theme": "dark" },
      title: "Afidh Adra | Software Engineer",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "Software Engineer building backend systems, APIs, and developer tools — Rust, Go, and TypeScript.",
        },
        { property: "og:title", content: "Afidh Adra | Software Engineer" },
        {
          property: "og:description",
          content:
            "I build backend systems, APIs, and the tools developers use every day.",
        },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Afidh Adra" },
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Bitcount+Grid+Double:wght@400;600&family=Architects+Daughter&display=swap",
        },
      ],
      noscript: [{ textContent: ".preloader{display:none!important}" }],
      script: [
        {
          innerHTML:
            "(function(){try{var t=localStorage.getItem('porto-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t)}else if(window.matchMedia('(prefers-color-scheme: light)').matches){document.documentElement.setAttribute('data-theme','light')}}catch(e){}})()",
        },
      ],
    },
  },
});
