// Moved out of app.html so the page can run under a CSP without inline scripts.
var cm = CodeMirror.fromTextArea(document.getElementById("editor"), {
  lineNumbers: true,
  lineWrapping: true,
  mode: "gfm",
  theme: "solarized"
});
var md = markdownit();
document.getElementById('target').innerHTML = md.render(document.getElementById("editor").value);
