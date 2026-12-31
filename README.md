# Sreeja Reddy Banda: portfolio

My personal website: projects, skills, experience and certificates, each behind its own door.

Plain HTML, CSS and JavaScript. No build step and no libraries.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## What is where

| File | What it holds |
| --- | --- |
| `index.html` | All the text: hero, doors, the four rooms, My story, contact |
| `js/main.js` | Behaviour. The roles on the flip calendar are the `ROLES` list at the top |
| `css/style.css` | Styling. Light and dark colours are the first block |
| `assets/Sreeja_Reddy_Banda_Resume.pdf` | The resume behind the download buttons. Replace the file and keep the name |
| `assets/img/` | Photo, project screens, resume preview |

## Change something

- **Add a project:** copy one `<section class="card">` inside `#room-projects` and raise its `--i` number by one.
- **Add years to My story:** each `<li>` in the story has `data-big` (up to four letters or digits, such as `2022`) and `data-stamp`.
- **New resume:** also replace `assets/img/resume-preview.webp`.

## Contact

[Email](mailto:sreejareddy685@gmail.com) · [LinkedIn](https://www.linkedin.com/in/sreeja-reddy-63b57a378/) · [GitHub](https://github.com/bandasreejareddy)
