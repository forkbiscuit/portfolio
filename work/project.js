// Click a picture to see it full size.
(()=>{let dlg,big;
document.addEventListener('click',e=>{const z=e.target.closest('.zm');if(z){if(!dlg){dlg=document.createElement('dialog');dlg.setAttribute('aria-label','Enlarged picture');big=new Image();const shut=document.createElement('button');shut.type='button';shut.textContent='Close';dlg.append(big,shut);document.body.append(dlg)}const i=z.querySelector('img');big.src=i.src;big.alt=i.alt;dlg.showModal()}else if(dlg&&dlg.open&&dlg.contains(e.target))dlg.close()})})();
