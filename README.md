# keiblackley.github.io

The GitHub Pages site for [@KeiBlackley](https://github.com/KeiBlackley), live at [keiblackley.github.io](https://keiblackley.github.io).

It is a single static page, styled to match [keirranblackley.com](https://keirranblackley.com), that lists every public repository on the account. The list is fetched live from the GitHub API, so new repositories appear automatically once they are made public.

![Social preview](assets/images/social-preview.png)

## How it works

- `index.html` – the page: header, hero, a short about section, the repositories section and a contact band.
- `assets/js/common.js` – the mobile menu, plus the repository loader. It calls `https://api.github.com/users/<user>/repos` (user taken from the `data-github-user` attribute on the repositories section) and renders each result as a showcase card with:
  - the repository's GitHub social preview as the art panel (custom upload if one exists, otherwise GitHub's auto-generated card), falling back to a two-letter monogram if it cannot load;
  - language, stars, forks, licence and up to four topics;
  - links to the repository and, when set, its homepage.
- `assets/css/shared.css` – design tokens, layout primitives, header/hero and responsive menu.
- `assets/css/index.css` – page-specific styles, including the alternating left/right showcase cards.
- `assets/images/` – avatar, favicon and the 1280×640 social preview image.
- `.nojekyll` – tells GitHub Pages to serve the files as-is.