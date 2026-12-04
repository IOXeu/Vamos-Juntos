(() => {
  const $ = id => document.getElementById(id);
  const state = { imageUrl: null, audioBlob: null, audioUrl: null, recorder: null, chunks: [], stream: null };
  const product = $("product"), title = $("cardTitle"), message = $("message");
  const imageInput = $("imageInput"), audioInput = $("audioInput"), recordBtn = $("recordBtn"), audioPlayer = $("audioPlayer");

  function updatePreview() {
    $("previewTitle").textContent = title.value.trim() || "Uma mensagem especial";
    $("previewMessage").textContent = message.value.trim() || "Sua mensagem aparecerá aqui.";
    $("previewProduct").textContent = "";
    $("previewProduct").hidden = true;
    $("cardPreview").dataset.product = product.value;
    $("previewBrand").hidden = product.value !== "pessoal";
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
    $("archiveBtn").disabled=false; $("shareBtn").disabled=false; updatePreview();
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
      const drawInvitation=()=>{
        // A arte ocupa o cartão inteiro; os dados ficam em uma faixa discreta sobre a imagem.
        const overlay=ctx.createLinearGradient(0,930,0,1500);
        overlay.addColorStop(0,"rgba(25,13,32,0)");
        overlay.addColorStop(.22,"rgba(25,13,32,.58)");
        overlay.addColorStop(1,"rgba(18,9,25,.96)");
        ctx.fillStyle=overlay;ctx.fillRect(0,900,1200,600);
        ctx.textAlign="left";
        if(product.value==="pessoal"){
          // PESSOAL: marca em destaque; textos do convite em áreas menores e reservadas.
          ctx.fillStyle="#f2dcae";ctx.font="bold 48px Georgia";
          ctx.fillText("VAMOS JUNTOS",76,1125);
          ctx.fillStyle="#fff0d5";ctx.font="bold 34px Georgia";
          wrapText(ctx,title.value.trim()||"Uma mensagem especial",76,1200,1048,40,2);
          ctx.fillStyle="#f5eaf2";ctx.font="22px Georgia";
          wrapText(ctx,message.value.trim()||"Sua mensagem aparecerá aqui.",76,1305,1048,30,3);
        }else{
          // EMPRESAS: sem marca da plataforma; áreas reservadas para textos escolhidos pelo lojista.
          ctx.fillStyle="#fff0d5";ctx.font="bold 48px Georgia";
          wrapText(ctx,title.value.trim()||" ",76,1190,1048,56,2);
          ctx.fillStyle="#f5eaf2";ctx.font="26px Georgia";
          wrapText(ctx,message.value.trim()||" ",76,1320,1048,34,3);
        }
        ctx.fillStyle="#c6a45a";ctx.beginPath();ctx.arc(91,1460,17,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#24182d";ctx.font="bold 23px Arial";ctx.textAlign="center";ctx.fillText("♫",91,1468);
        ctx.fillStyle="#f7e8f1";ctx.textAlign="left";ctx.font="bold 19px Arial";
        ctx.fillText("Mensagem de voz",122,1467);
        canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Falha ao gerar imagem")),"image/png");
      };
      if(state.imageUrl){
        const img=new Image();
        img.onload=()=>{
          const scale=Math.max(1200/img.width,1500/img.height),w=img.width*scale,h=img.height*scale;
          ctx.save();ctx.beginPath();ctx.rect(0,0,1200,1500);ctx.clip();
          ctx.drawImage(img,(1200-w)/2,(1500-h)/2,w,h);ctx.restore();
          drawInvitation();
        };
        img.onerror=reject;img.src=state.imageUrl;
      }else{
        const grad=ctx.createLinearGradient(0,0,1200,1500);
        grad.addColorStop(0,"#281832");grad.addColorStop(.52,"#765486");grad.addColorStop(1,"#3a2345");
        ctx.fillStyle=grad;ctx.fillRect(0,0,1200,1500);
        ctx.fillStyle="rgba(233,184,207,.18)";ctx.beginPath();ctx.arc(210,240,330,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="rgba(198,164,90,.16)";ctx.beginPath();ctx.arc(1030,650,360,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#f2dcae";ctx.textAlign="center";ctx.font="bold 82px Georgia";
        ctx.fillText("VAMOS JUNTOS",600,590);
        ctx.font="26px Arial";ctx.fillStyle="#f2dce9";ctx.fillText("UM CONVITE ESPECIAL",600,650);
        drawInvitation();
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
  function crc32(bytes){
    let crc=0xffffffff;
    for(const byte of bytes){
      crc^=byte;
      for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    return (crc^0xffffffff)>>>0;
  }
  function makeZip(files){
    const encoder=new TextEncoder(),localParts=[],centralParts=[];
    let offset=0;
    const dosTime=new Date(),time=(dosTime.getHours()<<11)|(dosTime.getMinutes()<<5)|(dosTime.getSeconds()>>1);
    const date=((Math.max(1980,dosTime.getFullYear())-1980)<<9)|((dosTime.getMonth()+1)<<5)|dosTime.getDate();
    for(const file of files){
      const name=encoder.encode(file.name),data=new Uint8Array(file.bytes),crc=crc32(data);
      const local=new Uint8Array(30+name.length),lv=new DataView(local.buffer);
      lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);
      lv.setUint16(8,0,true);lv.setUint16(10,time,true);lv.setUint16(12,date,true);
      lv.setUint32(14,crc,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);
      lv.setUint16(26,name.length,true);lv.setUint16(28,0,true);local.set(name,30);
      localParts.push(local,data);
      const central=new Uint8Array(46+name.length),cv=new DataView(central.buffer);
      cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);
      cv.setUint16(8,0x0800,true);cv.setUint16(10,0,true);cv.setUint16(12,time,true);cv.setUint16(14,date,true);
      cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);
      cv.setUint16(28,name.length,true);cv.setUint16(30,0,true);cv.setUint16(32,0,true);
      cv.setUint16(34,0,true);cv.setUint16(36,0,true);cv.setUint32(38,0,true);cv.setUint32(42,offset,true);
      central.set(name,46);centralParts.push(central);offset+=local.length+data.length;
    }
    const centralSize=centralParts.reduce((n,p)=>n+p.length,0);
    const end=new Uint8Array(22),ev=new DataView(end.buffer);
    ev.setUint32(0,0x06054b50,true);ev.setUint16(4,0,true);ev.setUint16(6,0,true);
    ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
    ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);ev.setUint16(20,0,true);
    return new Blob([...localParts,...centralParts,end],{type:"application/zip"});
  }
  async function buildArchive(){
    if(!state.audioBlob)throw new Error("Adicione ou grave uma mensagem de voz antes de arquivar.");
    const imageBlob=await makeCardBlob();
    const audioName="mensagem-de-voz"+extensionFor(state.audioBlob.type);
    return makeZip([
      {name:"cartao-vamos-juntos.png",bytes:await imageBlob.arrayBuffer()},
      {name:audioName,bytes:await state.audioBlob.arrayBuffer()}
    ]);
  }
  $("archiveBtn").addEventListener("click",async()=>{
    const button=$("archiveBtn");button.disabled=true;button.textContent="Preparando arquivo...";
    try{
      const zip=await buildArchive();
      downloadBlob(zip,"vamos-juntos-cartao-e-audio.zip");
      $("shareStatus").textContent="Arquivo ZIP criado com a imagem do cartão e a mensagem de voz.";
    }catch(err){$("shareStatus").textContent=err.message||"Não foi possível arquivar os arquivos.";}
    finally{button.disabled=!state.audioBlob;button.textContent="Arquivar cartão e áudio";}
  });
  $("shareBtn").addEventListener("click",async()=>{
    if(!state.audioBlob)return;
    const button=$("shareBtn");button.disabled=true;button.textContent="Preparando envio...";
    let whatsappWindow=null;
    try{
      const imageBlob=await makeCardBlob();
      const imageFile=new File([imageBlob],"cartao-vamos-juntos.png",{type:"image/png"});
      const audioFile=new File([state.audioBlob],"mensagem-de-voz"+extensionFor(state.audioBlob.type),{type:state.audioBlob.type||"audio/webm"});
      if(navigator.share&&navigator.canShare?.({files:[imageFile,audioFile]})){
        await navigator.share({
          title:title.value||"Cartão Vamos Juntos",
          text:"Receba este cartão e sua mensagem de voz!",
          files:[imageFile,audioFile]
        });
        $("shareStatus").textContent="Compartilhamento aberto. Escolha WhatsApp e depois o contato para enviar os dois arquivos.";
      }else{
        whatsappWindow=window.open("https://wa.me/?text="+encodeURIComponent("Preparei um cartão especial para você! Vou anexar a imagem e a mensagem de voz."),"_blank","noopener");
        const zip=await buildArchive();
        downloadBlob(zip,"vamos-juntos-cartao-e-audio.zip");
        $("shareStatus").textContent="Este navegador não compartilha arquivos diretamente. O ZIP foi arquivado; no WhatsApp, escolha o contato e anexe esse arquivo.";
        if(!whatsappWindow)$("shareStatus").textContent+=" Se o WhatsApp não abriu, abra-o manualmente.";
      }
    }catch(err){
      if(err.name==="AbortError")$("shareStatus").textContent="Compartilhamento cancelado. Nenhum arquivo foi enviado.";
      else $("shareStatus").textContent="Não foi possível compartilhar agora. Use “Arquivar cartão e áudio” e anexe o ZIP no WhatsApp.";
      if(whatsappWindow&&!whatsappWindow.closed)whatsappWindow.close();
    }finally{button.disabled=!state.audioBlob;button.textContent="Enviar pelo WhatsApp";}
  });
  updatePreview();
})();
