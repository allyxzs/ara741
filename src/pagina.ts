// Página: scanner corporal de raio-X de aeroporto — silhueta escaneada
// no centro, linha de varredura descendo e pontos de alerta sobre o
// corpo onde cada vulnerabilidade foi encontrada. Sem CDN.
export function paginaHTML(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 741 · Auditor de Segurança — scanner de raio-X</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:"Segoe UI",Verdana,sans-serif;background:#07141b;color:#d9f2f7}
header{padding:16px 26px;border-bottom:2px solid #14586b;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center}
h1{margin:0;font-size:24px}h1 span{color:#37c8e8}
.sub{color:#8fc3cf;font-size:13px;margin-top:4px}
.placar{border:2px solid #37c8e8;border-radius:8px;padding:8px 16px;background:#0b1e26}
.placar b{color:#7fe7ff;font-size:22px}
main{display:grid;grid-template-columns:400px 1fr 1fr;gap:22px;padding:22px 26px;align-items:start}
@media(max-width:1100px){main{grid-template-columns:1fr}}
.scanner{position:relative;background:radial-gradient(ellipse at 50% 40%,#123a49,#0b1e26 75%);border:3px solid #1d6a82;border-radius:16px;height:560px;overflow:hidden}
.scanner:before,.scanner:after{content:"";position:absolute;top:0;bottom:0;width:14px;background:repeating-linear-gradient(0deg,#1d6a82 0 18px,#0f4254 18px 36px)}
.scanner:before{left:0}.scanner:after{right:0}
.silhueta{position:absolute;left:50%;top:26px;transform:translateX(-50%);opacity:.92}
.varredura{position:absolute;left:14px;right:14px;height:5px;background:#7fe7ff;box-shadow:0 0 18px 6px rgba(55,200,232,.65);animation:desce 3.2s ease-in-out infinite alternate}
@keyframes desce{from{top:20px}to{top:530px}}
.ponto{position:absolute;width:20px;height:20px;border-radius:50%;border:2px solid #fff;transform:translate(-50%,-50%);cursor:help;animation:pulsa 1.1s infinite alternate}
@keyframes pulsa{from{box-shadow:0 0 0 0 rgba(255,255,255,.5)}to{box-shadow:0 0 0 9px rgba(255,255,255,0)}}
.critica{background:#d64541}.alta{background:#e07b24}.media{background:#e0a100}.baixa{background:#3fae5a}
.legenda{position:absolute;bottom:10px;left:0;right:0;text-align:center;font-size:12px;color:#8fc3cf}
textarea{width:100%;height:340px;background:#0b1e26;color:#d9f2f7;border:1px solid #1d6a82;border-radius:8px;padding:12px;font-family:Consolas,monospace;font-size:13px}
button{background:#37c8e8;color:#04222e;border:0;border-radius:6px;padding:11px 22px;font-weight:bold;cursor:pointer;margin-top:12px}
button:hover{background:#7fe7ff}
h2{font-size:16px;color:#7fe7ff;margin:0 0 12px}
.achado{background:#0b1e26;border-left:5px solid #888;border-radius:6px;padding:10px 14px;margin-bottom:10px;font-size:13px;line-height:1.5}
.achado.critica{border-color:#d64541}.achado.alta{border-color:#e07b24}.achado.media{border-color:#e0a100}.achado.baixa{border-color:#3fae5a}
.achado code{color:#ffd34d}
.achado .corr{color:#9fe8b1}
</style></head><body>
<header>
 <div><h1>ARA 741 · <span>Auditor de Segurança</span></h1>
 <div class="sub">scanner corporal de raio-X — vulnerabilidades encontradas e explicadas · 127.0.0.1:7410 · nada sai da máquina</div></div>
 <div class="placar" id="placar">aquecendo o scanner…</div>
</header>
<main>
 <section class="scanner" id="scanner" aria-label="silhueta escaneada">
  <svg class="silhueta" width="220" height="500" viewBox="0 0 220 500">
   <g fill="rgba(55,200,232,.20)" stroke="#37c8e8" stroke-width="2.5">
    <circle cx="110" cy="52" r="34"/>
    <path d="M78 96 Q110 82 142 96 L152 210 L138 214 L132 150 L128 300 L136 470 L112 470 L106 330 L100 470 L76 470 L84 300 L80 150 L74 214 L60 210 Z"/>
   </g>
   <g stroke="rgba(127,231,255,.45)" stroke-width="1.5">
    <path d="M84 130 Q110 142 136 130 M82 170 Q110 182 138 170 M84 300 L128 300"/>
   </g>
  </svg>
  <div class="varredura"></div>
  <div id="pontos"></div>
  <div class="legenda">cada ponto de alerta = uma vulnerabilidade, na altura da linha do código</div>
 </section>
 <section>
  <h2>Código para escanear</h2>
  <textarea id="codigo" spellcheck="false"></textarea>
  <button id="escanear">Passar pelo scanner</button>
  <p class="sub">14 regras locais (eval, SQL concatenado, innerHTML, crypto fraco…). Segredos aparecem mascarados. Não substitui revisão humana.</p>
 </section>
 <section>
  <h2>Relatório do raio-X</h2>
  <div id="achados"></div>
 </section>
</main>
<script>
var EXEMPLO=['const apiKey = "sk-ficticia-1234567890abcdef";',
'app.get("/usuario", (req, res) => {',
'  const sql = "SELECT * FROM usuarios WHERE id = " + req.query.id;',
'});',
'document.getElementById("saida").innerHTML = req.query.q;',
'exec("ping -c 1 " + req.query.host);',
'res.json({ resultado: eval(req.body.expressao) });',
'function tokenDeSessao() { return Math.random().toString(36).slice(2); }',
'crypto.createHash("md5").update(senha);',
'new https.Agent({ rejectUnauthorized: false });'].join("\n");
document.getElementById("codigo").value=EXEMPLO;
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function desenhar(rel){
  var c=rel.contagens;
  document.getElementById("placar").innerHTML="nota <b>"+rel.nota+"/100</b> · "+esc(rel.veredito)+
    " · "+c.critica+" crítica · "+c.alta+" alta · "+c.media+" média · "+c.baixa+" baixa";
  var pontos=document.getElementById("pontos");pontos.innerHTML="";
  rel.achados.forEach(function(a,i){
    var p=document.createElement("div");
    p.className="ponto "+a.severidade;
    var topo=8+84*(rel.linhas<=1?0.5:(a.linha-1)/(rel.linhas-1));
    var lado=50+((i%3)-1)*13;
    p.style.top=topo+"%";p.style.left=lado+"%";
    p.title=a.regra+" ("+a.cwe+") linha "+a.linha+" — "+a.titulo;
    pontos.appendChild(p);
  });
  var caixa=document.getElementById("achados");caixa.innerHTML="";
  if(!rel.achados.length)caixa.innerHTML='<div class="achado baixa">Nenhum padrão perigoso encontrado.</div>';
  rel.achados.forEach(function(a){
    var d=document.createElement("div");d.className="achado "+a.severidade;
    d.innerHTML="<b>["+a.severidade+"] linha "+a.linha+" · "+esc(a.regra)+"</b> ("+a.cwe+") — "+esc(a.titulo)+
      "<br>"+esc(a.explicacao)+'<br><span class="corr">→ '+esc(a.correcao)+"</span><br><code>"+esc(a.trecho)+"</code>";
    caixa.appendChild(d);
  });
}
function escanear(){
  fetch("/api/auditar",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({codigo:document.getElementById("codigo").value,arquivo:"codigo colado"})})
    .then(function(r){return r.json();}).then(desenhar);
}
document.getElementById("escanear").addEventListener("click",escanear);
fetch("/api/demo").then(function(r){return r.json();}).then(desenhar);
</script></body></html>`;
}
