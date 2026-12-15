(function () {
    "use strict";

    var consentKey = "mls-cookie-choice-v1";
    var socials = [
        ["Instagram", "https://www.instagram.com/metronome_list_studio/"],
        ["YouTube", "https://www.youtube.com/@metronomeliststudio"],
        ["TikTok", "https://tiktok.com/@metronomeliststud3"],
        ["Kwai", "https://kwaivideo.com/u/@metronomeliststudio/s3xx8CDN"]
    ];

    function setConsent(choice) {
        try {
            window.localStorage.setItem(consentKey, JSON.stringify({ choice: choice, savedAt: new Date().toISOString() }));
        } catch (error) {
            console.warn("Não foi possível salvar a preferência de cookies neste navegador.", error);
        }
    }

    function showConsentBanner() {
        if (document.querySelector(".site-cookie-banner")) return;
        var savedChoice = null;
        try {
            savedChoice = JSON.parse(window.localStorage.getItem(consentKey) || "null");
        } catch (error) {
            savedChoice = null;
        }
        if (savedChoice && (savedChoice.choice === "accepted" || savedChoice.choice === "rejected")) return;

        var banner = document.createElement("aside");
        banner.className = "site-cookie-banner";
        banner.setAttribute("role", "dialog");
        banner.setAttribute("aria-label", "Preferências de cookies");
        banner.innerHTML = "<div><strong>Privacidade e cookies</strong><p>Usamos armazenamento essencial para manter os recursos do site. Serviços de análise e publicidade não estão ativos nesta versão. Você pode aceitar ou recusar tecnologias opcionais futuras sem perder acesso à ferramenta. <a href='/privacy.html'>Saiba mais</a>.</p></div><div class='site-cookie-actions'><button type='button' data-choice='rejected'>Recusar opcionais</button><button type='button' data-choice='accepted'>Aceitar opcionais</button></div>";
        banner.addEventListener("click", function (event) {
            var button = event.target.closest("button[data-choice]");
            if (!button) return;
            setConsent(button.getAttribute("data-choice"));
            banner.remove();
        });
        document.body.appendChild(banner);
    }

    function renderFooter() {
        var footer = document.querySelector("footer");
        if (!footer) return;

        function resolveSiteLink(path) {
            var nestedPage = /\/(blog|contato|termos)(?:\/|$)/i.test(window.location.pathname);
            var localPreview = /^(localhost|127\.0\.0\.1|::1)$/i.test(window.location.hostname);
            if (!localPreview) return path;
            if (path === "/contato") return nestedPage ? "../contato/index.html" : "contato/index.html";
            if (path === "/termos") return nestedPage ? "../termos/index.html" : "termos/index.html";
            return path;
        }

        footer.innerHTML = "";
        var copyright = document.createElement("p");
        copyright.className = "site-footer-copyright";
        copyright.textContent = "© " + new Date().getFullYear() + " Metronome List Studio. Criado por Sandro Vingla, em Lages – SC.";

        var links = document.createElement("nav");
        links.className = "site-footer-links";
        links.setAttribute("aria-label", "Links institucionais");
        [["Contato", "/contato"], ["Termos de Uso", "/termos"], ["Privacidade", "/privacy.html"], ["Sobre", "/sobre.html"]].forEach(function (item) {
            var link = document.createElement("a");
            link.href = resolveSiteLink(item[1]);
            link.textContent = item[0];
            links.appendChild(link);
        });

        var social = document.createElement("p");
        social.className = "site-footer-social";
        var label = document.createElement("strong");
        label.textContent = "Siga nas redes: ";
        social.appendChild(label);
        socials.forEach(function (item, index) {
            if (index) social.appendChild(document.createTextNode(" · "));
            var link = document.createElement("a");
            link.href = item[1];
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = item[0];
            social.appendChild(link);
        });

        var manage = document.createElement("button");
        manage.type = "button";
        manage.className = "site-cookie-manage";
        manage.textContent = "Preferências de cookies";
        manage.addEventListener("click", function () {
            try { window.localStorage.removeItem(consentKey); } catch (error) { /* Preferências podem estar bloqueadas. */ }
            showConsentBanner();
        });

        footer.appendChild(copyright);
        footer.appendChild(links);
        footer.appendChild(social);
        footer.appendChild(manage);
    }

    function enhanceBlog() {
        var cards = Array.prototype.slice.call(document.querySelectorAll(".blog-grid .blog-card"));
        if (cards.length) {
            cards.forEach(function (card) {
                var meta = card.querySelector(".blog-meta");
                if (meta && !meta.textContent.includes("Sandro Vingla")) {
                    meta.appendChild(document.createElement("br"));
                    var author = document.createElement("span");
                    author.className = "blog-author";
                    author.textContent = "Por Sandro Vingla";
                    meta.appendChild(author);
                }
            });
            cards.sort(function (a, b) {
                var dateA = parseDate(a.querySelector(".blog-meta"));
                var dateB = parseDate(b.querySelector(".blog-meta"));
                var valueA = dateA ? dateA.year * 12 + dateA.month : -Infinity;
                var valueB = dateB ? dateB.year * 12 + dateB.month : -Infinity;
                var hrefA = (a.querySelector("a[href]") || {}).getAttribute("href") || "";
                var hrefB = (b.querySelector("a[href]") || {}).getAttribute("href") || "";
                if (hrefA.indexOf("ray-charles-cego-musica") !== -1) valueA += 0.8;
                if (hrefB.indexOf("ray-charles-cego-musica") !== -1) valueB += 0.8;
                return valueB - valueA;
            }).forEach(function (card) { card.parentNode.appendChild(card); });
        }

        var article = document.querySelector("body > .container article, main article, body > article");
        var meta = document.querySelector(".article-meta");
        var heading = document.querySelector("header h1, .content-header h1, h1");
        if (!article || !meta || !heading || document.querySelector(".article-author")) return;

        var authorMeta = document.querySelector("meta[name='author']");
        if (!authorMeta) {
            authorMeta = document.createElement("meta");
            authorMeta.name = "author";
            document.head.appendChild(authorMeta);
        }
        authorMeta.content = "Sandro Vingla";

        var authorLine = document.createElement("p");
        authorLine.className = "article-author";
        authorLine.innerHTML = "Por <a href='/sobre.html'>Sandro Vingla</a>";
        meta.insertAdjacentElement("afterend", authorLine);

        var published = parseDate(meta);
        var canonical = document.querySelector("link[rel='canonical']");
        var articleUrl = canonical ? canonical.href : window.location.href;
        if (published) {
            var publicationDate = published.year + "-" + String(published.month + 1).padStart(2, "0");
            var structured = {
                "@context": "https://schema.org",
                "@type": "Article",
                "headline": heading.textContent.trim(),
                "description": (document.querySelector("meta[name='description']") || {}).content || heading.textContent.trim(),
                "author": { "@type": "Person", "name": "Sandro Vingla", "url": "https://metronome-list.netlify.app/sobre" },
                "publisher": { "@type": "Organization", "name": "Metronome List Studio" },
                "datePublished": publicationDate,
                "mainEntityOfPage": articleUrl
            };
            var updatedMatch = meta.textContent.match(/Atualizado em\s+(\d{2})\/(\d{2})\/(\d{4})/i);
            if (updatedMatch) structured.dateModified = updatedMatch[3] + "-" + updatedMatch[2] + "-" + updatedMatch[1];
            var jsonLd = document.createElement("script");
            jsonLd.type = "application/ld+json";
            jsonLd.textContent = JSON.stringify(structured);
            document.head.appendChild(jsonLd);
        }

        var breadcrumb = document.createElement("script");
        breadcrumb.type = "application/ld+json";
        breadcrumb.textContent = JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Início", "item": "https://metronome-list.netlify.app/" },
                { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://metronome-list.netlify.app/blog" },
                { "@type": "ListItem", "position": 3, "name": heading.textContent.trim(), "item": articleUrl }
            ]
        });
        document.head.appendChild(breadcrumb);
    }

    function parseDate(element) {
        if (!element) return 0;
        var text = element.textContent.replace(/\s+/g, " ");
        var match = text.match(/(Janeiro|Fevereiro|Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro)(?:\s+de)?\s+(20\d{2})/i);
        if (!match) return null;
        var months = { janeiro: 0, fevereiro: 1, "março": 2, abril: 3, maio: 4, junho: 5, julho: 6, agosto: 7, setembro: 8, outubro: 9, novembro: 10, dezembro: 11 };
        return { year: Number(match[2]), month: months[match[1].toLowerCase()] };
    }

    function addStyles() {
        var style = document.createElement("style");
        style.textContent = ".site-footer-links{display:flex;justify-content:center;flex-wrap:wrap;gap:.45rem 1rem;margin:.75rem 0}.site-footer-links a,.site-footer-social a,.site-cookie-manage{color:inherit}.site-footer-social{margin:.5rem 0}.site-cookie-manage{border:0;background:transparent;text-decoration:underline;cursor:pointer;font:inherit}.site-cookie-banner{position:fixed;z-index:10000;left:1rem;right:1rem;bottom:1rem;display:flex;align-items:center;justify-content:space-between;gap:1rem;max-width:980px;margin:auto;padding:1rem 1.2rem;background:#fff;color:#1f2937;border:1px solid #dbe3ee;border-radius:14px;box-shadow:0 12px 40px rgba(15,23,42,.22);font:16px/1.5 system-ui,sans-serif}.site-cookie-banner p{margin:.35rem 0 0}.site-cookie-banner a{color:#1d4ed8}.site-cookie-actions{display:flex;gap:.5rem;flex-wrap:wrap;flex:none}.site-cookie-actions button{padding:.65rem .85rem;border:1px solid #475569;border-radius:8px;background:#fff;color:#1f2937;font-weight:600;cursor:pointer}.site-cookie-actions button[data-choice='accepted']{background:#1d4ed8;color:#fff;border-color:#1d4ed8}.article-author{margin:.35rem 0 1.2rem;font-size:.95rem;opacity:.92}.blog-author{display:inline-block;margin-top:.25rem;font-size:.9em}@media(max-width:680px){.site-cookie-banner{left:.5rem;right:.5rem;bottom:.5rem;display:block;padding:.9rem}.site-cookie-actions{margin-top:.75rem}.site-cookie-actions button{flex:1}}";
        document.head.appendChild(style);
    }

    document.addEventListener("DOMContentLoaded", function () {
        addStyles();
        renderFooter();
        enhanceBlog();
        showConsentBanner();
    });
})();
