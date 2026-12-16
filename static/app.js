// Moved out of app.html so the page can run under a CSP without inline scripts.
md = md.use(markdownitIncrementalDOM);
md = md.use(markdownitKaTeX);
function status(text, color){
  document.getElementById("connstatus").innerHTML = text;
  document.getElementById("connstatus").style.color = color;
  if(text == "")
    document.getElementById("connstatus").style.display = "none";
  else
    document.getElementById("connstatus").style.display = "inline-block";
}
var dragging = false;
function dragstart(e) { dragging = true; }
function dragend(e) { dragging = false; }
function dragmove(e) {
  if(dragging) {
    var x = e.clientX !== undefined ? e.clientX : e.touches[0].clientX;
    var pct = (100*x/Math.max(
      document.body.scrollWidth,
      document.documentElement.scrollWidth,
      document.body.offsetWidth,
      document.documentElement.offsetWidth,
      document.documentElement.clientWidth
    ));
    if (pct < 5) pct = 5;
    if (pct > 95) pct = 95;
    document.getElementsByClassName("CodeMirror")[0].style.width = (pct-0.5) + "%";
    document.getElementById("target").style.width = (100-pct-0.5) + "%";
  }
}

var dragbar = document.getElementById("dragbar");
dragbar.addEventListener("mousedown", dragstart, { passive: true });
dragbar.addEventListener("touchstart", dragstart, { passive: true });
dragbar.addEventListener("mouseup", dragend, { passive: true });
dragbar.addEventListener("touchend", dragend, { passive: true });
document.addEventListener("mousemove", dragmove, { passive: true });
document.addEventListener("touchmove", dragmove, { passive: true });

var connected = false;
cm.getWrapperElement().style.backgroundColor="#666";
cm.getWrapperElement().style.opacity="40%";
cm.on("beforeChange", function(instance, changeObj){
  if(!connected)
    changeObj.cancel();
});
function establishConnection(){
  status("Connecting...", "goldenrod");
  var socket = new WebSocket("wss://" + location.host + "/ws" + location.pathname);
  function change(instance, changeObj){
    if(changeObj.origin != "remote"){
      socket.send(JSON.stringify({
        From:    {Line: changeObj.from.line, Ch: changeObj.from.ch},
        To:      {Line: changeObj.to.line, Ch: changeObj.to.ch},
        Added:   changeObj.text
      }));
    }
    IncrementalDOM.patch(
      document.getElementById('target'),
      md.renderToIncrementalDOM(instance.getValue())
    );
  }
  socket.addEventListener('open', function(event) {
    cm.on("change", change);
    cm.display.input.blur();
    console.log("opened connection with server: ", event);
    status("", "green");
  });
  socket.addEventListener('message', function(msg) {
    connected = true;
    cm.getWrapperElement().style.backgroundColor="";
    cm.getWrapperElement().style.opacity="";

    console.log("recv: ", msg.data);
    var versionedchange = JSON.parse(msg.data)
    var change = JSON.parse(msg.data);
    cm.replaceRange(
      change.Added.join("\n"),
      {line: change.From.Line, ch: change.From.Ch},
      {line: change.To.Line, ch: change.To.Ch},
      "remote"
    );
  });
  socket.addEventListener('close', function(event) {
    connected = false;
    cm.getWrapperElement().style.backgroundColor="#666";
    cm.getWrapperElement().style.opacity="40%";
    cm.display.input.blur();
    cm.off("change", change);
    status("Disconnected, trying again in <span id='countdown'>3</span> seconds...", "red");
    setTimeout(function(){document.getElementById("countdown").innerText = "2";}, 1000);
    setTimeout(function(){document.getElementById("countdown").innerText = "1";}, 2000);
    setTimeout(establishConnection, 3000);
  });
}
establishConnection();
var nub = document.getElementById("nub");
var intro = document.getElementById("intro");
nub.onclick = function(e){
  nub.className="";
  intro.className="active";
  document.onclick = function(){
    nub.className="active";
    intro.className="";
    document.onclick = undefined;
  };
  if(e)
    e.stopPropagation();
};
intro.onclick = function(e){ e.stopPropagation(); };
setTimeout(nub.onclick, 100);
