// Click a picture to see it full size.
const dlg=document.createElement('dialog');dlg.setAttribute('aria-label','Enlarged picture');
const big=new Image(),shut=document.createElement('button');shut.type='button';shut.textContent='Close';dlg.append(big,shut);document.body.append(dlg);
document.addEventListener('click',e=>{const z=e.target.closest('.zm');if(z){const i=z.querySelector('img');big.src=i.src;big.alt=i.alt;dlg.showModal()}else if(dlg.open&&dlg.contains(e.target))dlg.close()});
// Hand the next project's picture over to the next page.
const nx=document.querySelector('.nx');nx&&nx.addEventListener('click',()=>{document.querySelector('.hi img').style.viewTransitionName='none';nx.querySelector('img').style.viewTransitionName='hero'});
addEventListener('pageshow',e=>{if(e.persisted&&nx){document.querySelector('.hi img').style.viewTransitionName='';nx.querySelector('img').style.viewTransitionName=''}});
