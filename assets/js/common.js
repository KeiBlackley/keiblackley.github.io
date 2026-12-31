(() => {
    const header = document.querySelector('.menu-header');
    const toggle = header?.querySelector('.menu-toggle');
    const navigation = header?.querySelector('#main-navigation');
    if (!header || !toggle || !navigation) return;

    const mobile = window.matchMedia('(max-width: 48rem)');

    function setOpen(open) {
        header.classList.toggle('menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        navigation.inert = mobile.matches && !open;
    }

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    navigation.addEventListener('click', (event) => {
        if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', (event) => {
        if (!header.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            toggle.focus();
        }
    });
    mobile.addEventListener('change', () => setOpen(false));

    setOpen(false);
    header.classList.add('menu-ready');
    toggle.hidden = false;
})();

(() => {
    const sections = document.querySelectorAll('[data-github-user]');
    if (!sections.length) return;

    // Art colours matching the project showcases on keirranblackley.com.
    const knownArt = [
        [/stockei|storestock/i, 'stock-art'],
        [/fairanalysis/i, 'fairanalysis-art'],
        [/keicms/i, 'cms-art'],
    ];
    const palette = ['#003366', '#1e1e1e', '#a7191e', '#315d70', '#244b29', '#4b2a6b', '#165781', '#7a4a00'];
    const languageColours = {
        PHP: '#4f5d95', JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#563d7c',
        Python: '#3572a5', Java: '#b07219', Kotlin: '#a97bff', Shell: '#89e051', PowerShell: '#012456',
        C: '#555555', 'C++': '#f34b7d', 'C#': '#178600', Go: '#00add8', Rust: '#dea584', Swift: '#f05138',
        Dart: '#00b4ab', Ruby: '#701516', SQL: '#e38c00', Vue: '#41b883', Dockerfile: '#384d54',
    };

    const hash = (text) => [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);

    function artFor(repo) {
        const match = knownArt.find(([pattern]) => pattern.test(repo.name));
        if (match) return { className: match[1], style: '' };
        return { className: '', style: `--art: ${palette[hash(repo.name) % palette.length]}` };
    }

    function monogram(name) {
        const words = name.replace(/[-_.]+/g, ' ').trim().split(/\s+/);
        const letters = words.length > 1 ? words.slice(0, 2).map((word) => word[0]) : [name.slice(0, 2)];
        return letters.join('').toUpperCase();
    }

    function relativeDate(iso) {
        const days = Math.floor((Date.now() - new Date(iso)) / 86400000);
        if (days < 1) return 'Updated today';
        if (days < 30) return `Updated ${days} day${days === 1 ? '' : 's'} ago`;
        const months = Math.floor(days / 30);
        if (months < 12) return `Updated ${months} month${months === 1 ? '' : 's'} ago`;
        const years = Math.floor(days / 365);
        return `Updated ${years} year${years === 1 ? '' : 's'} ago`;
    }

    function element(tag, props = {}, children = []) {
        const node = document.createElement(tag);
        Object.entries(props).forEach(([key, value]) => {
            if (value === null || value === undefined || value === false) return;
            if (key === 'text') node.textContent = value;
            else if (key === 'html') node.innerHTML = value;
            else node.setAttribute(key, value);
        });
        children.forEach((child) => node.append(child));
        return node;
    }

    function externalLink(href, label, props = {}) {
        return element('a', { href, target: '_blank', rel: 'noopener', ...props }, [
            document.createTextNode(`${label} `),
            element('span', { 'aria-hidden': 'true', text: '\u2197' }),
        ]);
    }

    function renderRepo(repo) {
        const art = artFor(repo);
        const label = [repo.language, repo.archived ? 'Archived' : repo.fork ? 'Fork' : null].filter(Boolean).join(' / ') || 'Repository';

        const meta = element('p', { class: 'repo-meta' });
        if (repo.language) {
            meta.append(element('span', { class: 'lang', style: `--lang: ${languageColours[repo.language] || '#8da3ae'}`, text: repo.language }));
        }
        meta.append(element('span', { text: `\u2605 ${repo.stargazers_count}`, title: 'Stars' }));
        meta.append(element('span', { text: `\u2442 ${repo.forks_count}`, title: 'Forks' }));
        if (repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION') {
            meta.append(element('span', { text: repo.license.spdx_id, title: 'License' }));
        }
        (repo.topics || []).slice(0, 4).forEach((topic) => {
            meta.append(element('a', { href: `https://github.com/topics/${encodeURIComponent(topic)}`, target: '_blank', rel: 'noopener', text: `#${topic}` }));
        });

        const links = element('div', { class: 'project-links' }, [
            externalLink(repo.html_url, `Explore ${repo.name}`, { class: 'project-link' }),
        ]);
        if (repo.homepage) {
            const homepage = /^https?:\/\//i.test(repo.homepage) ? repo.homepage : `https://${repo.homepage}`;
            links.append(externalLink(homepage, 'Visit site', { class: 'project-link' }));
        }

        // GitHub serves the repository's social preview here: the custom upload if one
        // exists, otherwise an auto-generated card. The first path segment is a cache key.
        const preview = element('img', {
            class: 'repo-preview',
            src: `https://opengraph.githubassets.com/${encodeURIComponent(repo.pushed_at)}/${repo.full_name}`,
            alt: '',
            loading: 'lazy',
            decoding: 'async',
        });
        const artPanel = element('div', { class: `showcase-art ${art.className}`.trim(), style: art.style || null, 'aria-hidden': 'true' }, [
            element('span', { class: 'repo-mark', text: monogram(repo.name) }),
            preview,
            element('p', { class: 'repo-art-foot footer-label' }, [
                element('span', { text: repo.full_name }),
                element('span', { text: relativeDate(repo.pushed_at) }),
            ]),
        ]);
        preview.addEventListener('load', () => artPanel.classList.add('has-preview'));
        preview.addEventListener('error', () => preview.remove());

        return element('article', { class: 'showcase' }, [
            artPanel,
            element('div', { class: 'showcase-content' }, [
                element('p', { class: 'project-label', text: label }),
                element('h3', {}, [element('a', { href: repo.html_url, target: '_blank', rel: 'noopener', title: repo.name, text: repo.name })]),
                element('p', { class: 'showcase-description', text: repo.description || 'No description yet. Have a look at the code to see what it is about.' }),
                meta,
                links,
            ]),
        ]);
    }

    function showStatus(status, message, loading = false) {
        status.hidden = false;
        status.classList.toggle('is-loading', loading);
        status.replaceChildren(element('p', { html: message }));
    }

    async function fetchRepos(url) {
        const response = await fetch(url, {
            cache: 'no-store',
            headers: { Accept: 'application/vnd.github+json' },
        });
        if (response.status === 429 || (response.status === 403 && (response.headers.get('x-ratelimit-remaining') === '0' || response.headers.has('retry-after')))) {
            throw new Error('GitHub API rate limit reached.');
        }
        if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);
        return (await response.json()).filter((repo) => !repo.private);
    }

    async function load(section) {
        const user = section.dataset.githubUser;
        const source = section.dataset.githubSource || 'user';
        const list = section.querySelector('.repo-list');
        const status = section.querySelector('.repo-status');
        if (!user || !list || !status) return;

        const isOrganisations = source === 'organisations';
        const profileUrl = isOrganisations
            ? `https://github.com/${encodeURIComponent(user)}?tab=organizations`
            : `https://github.com/${encodeURIComponent(user)}?tab=repositories`;

        showStatus(status, isOrganisations ? 'Loading public organisation repositories&hellip;' : 'Loading public repositories&hellip;', true);
        try {
            let repos;
            if (isOrganisations) {
                const organisations = (section.dataset.githubOrganisations || '')
                    .split(',')
                    .map((organisation) => organisation.trim())
                    .filter(Boolean);
                const organisationRepos = await Promise.all(organisations.map((organisation) =>
                    fetchRepos(`https://api.github.com/orgs/${encodeURIComponent(organisation)}/repos?type=public&per_page=100&sort=pushed`)
                ));
                repos = organisationRepos.flat();
            } else {
                repos = await fetchRepos(`https://api.github.com/users/${encodeURIComponent(user)}/repos?type=public&per_page=100&sort=pushed`);
            }
            repos.sort((a, b) => Number(a.archived) - Number(b.archived) || new Date(b.pushed_at) - new Date(a.pushed_at));

            if (!repos.length) {
                const emptyMessage = isOrganisations
                    ? `No public organisation repositories are available. Public memberships are listed on <a href="${profileUrl}" target="_blank" rel="noopener">GitHub</a>.`
                    : `Nothing public just yet. Keep an eye on <a href="${profileUrl}" target="_blank" rel="noopener">GitHub</a> for what comes next.`;
                showStatus(status, emptyMessage);
                return;
            }
            list.replaceChildren(...repos.map(renderRepo));
            status.hidden = true;
        } catch (error) {
            console.error(error);
            const message = error instanceof Error && error.message === 'GitHub API rate limit reached.'
                ? 'GitHub is temporarily rate-limiting repository requests. <br/>Reload the page after the limit resets.'
                : 'The repository list could not be loaded right now.';
            showStatus(status, `${message} <br/>You can still browse everything directly on <a href="${profileUrl}" target="_blank" rel="noopener">GitHub</a>.`);
        }
    }

    sections.forEach(load);
})();
