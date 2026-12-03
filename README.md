# ewerthon.dev (IEwerthonDev.github.io)

Portfólio pessoal. Uma cabeça 3D estilo anime no centro, com as seções ao redor: ela vira o rosto pro assunto que você aponta, com uma expressão diferente, e bate cabeça no ritmo quando o som está ligado.

- Sem build: HTML, CSS e módulos JS. Three.js vem do jsDelivr.
- Todo o texto (PT/EN) fica em `js/content.js`, que alimenta a página 3D, a versão acessível (`acessivel.html`) e o `llms.txt` (`node tools/build-llms.mjs`).
- A playlist (`js/playlist.js`) toca pelo player do YouTube. Pra mapear partes calmas e pesadas de uma música, abra o site com `?mapear`.
- Currículo em PDF: `python3 tools/build_cv.py`.

Rodar local: `python3 -m http.server` na pasta e abrir http://localhost:8000.
