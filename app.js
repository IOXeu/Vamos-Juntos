(() => {
  const $ = id => document.getElementById(id);
  const state = { imageUrl: null, audioBlob: null, audioUrl: null, recorder: null, chunks: [], stream: null };
  const product = $("product"), title = $("cardTitle"), message = $("message");
  const imageInput = $("imageInput"), audioInput = $("audioInput"), recordBtn = $("recordBtn"), audioPlayer = $("audioPlayer");

  function updatePreview() {
    $("previewTitle").textContent = title.value.trim() || "Uma mensagem especial";
    $("previewMessage").textContent = message.value.trim() || "Sua mensagem aparecerá aqui.";
    $("previewProduct").textContent = product.value === "empresas" ? "VAMOS JUNTOS EMPRESAS" : "VAMOS JUNTOS PESSOAL";
    $("charCount").textContent = message.value.length;
    $("previewAudioStatus").textContent = state.audioBlob ? "Áudio pronto para compartilhar" : "Áudio ainda não adicionado";
  }
  [product,title,message].forEach(el => el.addEventListener("input",updatePreview));

  imageInput.addEventListener("change", () => {
    const file = imageInput.files?.[0]; if (!file) return;
    if (file.size > 10*1024*1024 || !["image/jpeg","image/png","image/webp"].includes(file.type)) {
      alert("Selecione JPG, PNG ou WEBP com até 10 MB."); imageInput.value=""; return;
    }
    if(state.imageUrl) URL.revokeObjectURL(state.imageUrl);
    state.imageUrl=URL.createObjectURL(file);
    $("previewImage").replaceChildren();
    const img=document.createElement("img"); img.src=state.imageUrl; img.alt="Imagem do cartão";
    $("previewImage").appendChild(img); $("imageName").textContent=file.name;
  });

  function setAudio(blob,name) {
    state.audioBlob=blob;
    if(state.audioUrl) URL.revokeObjectURL(state.audioUrl);
    state.audioUrl=URL.createObjectURL(blob); audioPlayer.src=state.audioUrl; audioPlayer.hidden=false;
    $("audioMeta").hidden=false; $("audioMeta").textContent=`${name} · ${(blob.size/1048576).toFixed(2)} MB`;
    $("downloadAudio").disabled=false; $("shareBtn").disabled=false; updatePreview();
  }
  audioInput.addEventListener("change",()=>{
    const file=audioInput.files?.[0]; if(!file)return;
    if(!file.type.startsWith("audio/")){alert("Selecione um arquivo de áudio.");audioInput.value="";return;}
    setAudio(file,file.name); $("recordStatus").textContent="Áudio adicionado.";
  });

  recordBtn.addEventListener("click",async()=>{
    if(state.recorder?.state==="recording"){state.recorder.stop();recordBtn.textContent="● Gravar mensagem";$("recordStatus").textContent="Finalizando gravação...";return;}
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){$("recordStatus").textContent="Gravação exige navegador compatível e página HTTPS ou localhost. Você também pode adicionar um áudio existente.";return;}
    try{
      state.stream=await navigator.mediaDevices.getUserMedia({audio:true});
      const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4"].find(t=>MediaRecorder.isTypeSupported(t));
      state.chunks=[]; state.recorder=new MediaRecorder(state.stream,mime?{mimeType:mime}:undefined);
      state.recorder.ondataavailable=e=>{if(e.data.size)state.chunks.push(e.data);};
      state.recorder.onstop=()=>{
        const blob=new Blob(state.chunks,{type:state.recorder.mimeType||"audio/webm"});
        setAudio(blob,"mensagem-de-voz");state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;
        $("recordStatus").textContent="Gravação concluída. Ouça ou exporte sua mensagem.";
      };
      state.recorder.start();recordBtn.textContent="■ Parar gravação";$("recordStatus").textContent="Gravando... fale sua mensagem.";
    }catch{$("recordStatus").textContent="Não foi possível acessar o microfone. Verifique a permissão do navegador.";}
  });

  function wrapText(ctx,text,x,y,maxWidth,lineHeight,maxLines){
    const words=text.split(/\s+/);let line="",lines=[];
    for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}
    if(line)lines.push(line);lines.slice(0,maxLines).forEach((ln,i)=>ctx.fillText(ln,x,y+i*lineHeight));
  }
  function makeCardBlob(){
    return new Promise((resolve,reject)=>{
      const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=1500;
      const ctx=canvas.getContext("2d");
      const finish=()=>{
        ctx.fillStyle="#fff";ctx.fillRect(0,660,1200,840);
        ctx.fillStyle="#3157c8";ctx.font="bold 24px Arial";ctx.textAlign="left";
        ctx.fillText(product.value==="empresas"?"VAMOS JUNTOS EMPRESAS":"VAMOS JUNTOS PESSOAL",85,745);
        ctx.fillStyle="#172033";ctx.font="bold 58px Georgia";
        wrapText(ctx,title.value.trim()||"Uma mensagem especial",85,850,1030,72,2);
        ctx.fillStyle="#505b6e";ctx.font="34px Georgia";
        wrapText(ctx,message.value.trim()||"Sua mensagem aparecerá aqui.",85,1010,1030,52,7);
        ctx.fillStyle="#3157c8";ctx.beginPath();ctx.arc(105,1390,28,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#fff";ctx.font="28px Arial";ctx.textAlign="center";ctx.fillText("♫",105,1400);
        ctx.fillStyle="#172033";ctx.textAlign="left";ctx.font="bold 25px Arial";ctx.fillText("Mensagem de voz em arquivo separado",155,1400);
        canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Falha ao gerar imagem")),"image/png");
      };
      if(state.imageUrl){
        const img=new Image();img.onload=()=>{
          const scale=Math.max(1200/img.width,660/img.height),w=img.width*scale,h=img.height*scale;
          ctx.save();ctx.beginPath();ctx.rect(0,0,1200,660);ctx.clip();ctx.drawImage(img,(1200-w)/2,(660-h)/2,w,h);ctx.restore();finish();
        };img.onerror=reject;img.src=state.imageUrl;
      }else{
        const grad=ctx.createLinearGradient(0,0,1200,660);grad.addColorStop(0,"#18233e");grad.addColorStop(1,"#6678b4");
        ctx.fillStyle=grad;ctx.fillRect(0,0,1200,660);ctx.fillStyle="rgba(255,255,255,.12)";
        ctx.beginPath();ctx.arc(180,120,300,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.textAlign="center";
        ctx.font="38px Arial";ctx.fillText("VAMOS JUNTOS",600,300);ctx.font="bold 100px Georgia";ctx.fillText("Uma mensagem",600,410);finish();
      }
    });
  }
  function downloadBlob(blob,filename){
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function extensionFor(type=""){
    if(type.includes("mp4")||type.includes("m4a"))return ".m4a";
    if(type.includes("mpeg")||type.includes("mp3"))return ".mp3";
    if(type.includes("ogg"))return ".ogg";if(type.includes("wav"))return ".wav";return ".webm";
  }
  $("downloadImage").addEventListener("click",async()=>{try{downloadBlob(await makeCardBlob(),"cartao-vamos-juntos.png");$("shareStatus").textContent="Imagem preparada.";}catch{$("shareStatus").textContent="Não foi possível gerar a imagem.";}});
  $("downloadAudio").addEventListener("click",()=>{if(state.audioBlob)downloadBlob(state.audioBlob,"mensagem-de-voz"+extensionFor(state.audioBlob.type));});
  $("shareBtn").addEventListener("click",async()=>{
    if(!state.audioBlob)return;
    try{
      const imageBlob=await makeCardBlob();
      const imageFile=new File([imageBlob],"cartao-vamos-juntos.png",{type:"image/png"});
      const audioFile=new File([state.audioBlob],"mensagem-de-voz"+extensionFor(state.audioBlob.type),{type:state.audioBlob.type||"audio/webm"});
      if(navigator.canShare?.({files:[imageFile,audioFile]})){
        await navigator.share({title:title.value||"Cartão Vamos Juntos",text:"Receba este cartão e sua mensagem de voz!",files:[imageFile,audioFile]});
        $("shareStatus").textContent="Selecione WhatsApp ou outro destino na janela de compartilhamento.";
      }else{
        downloadBlob(imageBlob,imageFile.name);downloadBlob(state.audioBlob,audioFile.name);
        window.open("https://wa.me/?text="+encodeURIComponent("Preparei um cartão especial para você! Estou enviando a imagem e a mensagem de voz em arquivos separados."),"_blank","noopener");
        $("shareStatus").textContent="Arquivos baixados. Anexe os dois manualmente à conversa do WhatsApp.";
      }
    }catch(err){if(err.name!=="AbortError")$("shareStatus").textContent="Compartilhamento indisponível. Baixe os arquivos separadamente.";}
  });
  updatePreview();
})();
