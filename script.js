'use strict';
const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('#navigation');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);menu.querySelector('span').textContent=open?'−':'+';});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open');menu.querySelector('span').textContent='+';}));
const filters=document.querySelectorAll('.filter'),projects=document.querySelectorAll('.project');
filters.forEach(filter=>filter.addEventListener('click',()=>{filters.forEach(f=>{f.classList.toggle('active',f===filter);f.setAttribute('aria-pressed',String(f===filter));});projects.forEach(p=>{p.hidden=filter.dataset.filter!=='all'&&!p.dataset.category.split(' ').includes(filter.dataset.filter);});}));
const concepts=[{title:'Refresh the ordinary.',description:'A fictional beverage identity exploring punchy color, expressive packaging and shelf presence.'},{title:'Move with purpose.',description:'An editorial campaign concept exploring confident fashion imagery through an unexpected visual language.'},{title:'Less, but better.',description:'A skincare packaging concept that uses a restrained palette and tactile materials to communicate calm.'},{title:"Built for what's next.",description:'A concept for a responsive digital experience, combining bold graphic hierarchy with accessible navigation.'}];
const dialog=document.getElementById('project-dialog');let activeProject;
document.querySelectorAll('.project-image').forEach((el,i)=>{const img=new Image();img.onload=()=>{el.style.backgroundImage='url("assets/project-'+(i+1)+'.webp")';el.classList.add('has-image');};img.src='assets/project-'+(i+1)+'.webp';el.addEventListener('click',()=>{activeProject=el;const c=concepts[Number(el.dataset.project)];dialog.querySelector('h2').textContent=c.title;dialog.querySelector('.dialog-content>p:not(.eyebrow)').textContent=c.description;const target=dialog.querySelector('.dialog-image');target.style.backgroundImage=el.style.backgroundImage;target.style.backgroundColor=getComputedStyle(el).backgroundColor;dialog.showModal();});});
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.querySelector('a').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>activeProject?.focus({preventScroll:true}));
document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{document.querySelector('#service').value=a.dataset.service;}));
document.querySelectorAll('.service-list details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.service-list details').forEach(other=>{if(other!==d)other.open=false;});}));
document.getElementById('brief-form').addEventListener('submit',e=>{e.preventDefault();const data=new FormData(e.target);const text='CROSS’N DOT — PROJECT BRIEF\n\nName: '+data.get('name')+'\nEmail: '+data.get('email')+'\nService: '+data.get('service')+'\n\nProject details:\n'+data.get('project');const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='cross-n-dot-project-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);document.getElementById('form-status').textContent='Your project brief was prepared for download. You can share it with the studio; no message was sent.';});
document.getElementById('year').textContent=new Date().getFullYear();

// Carry the chosen service from the standalone showcase into the brief.
const chosenService = new URLSearchParams(location.search).get('service');
const serviceField = document.querySelector('#service');
if ([...serviceField.options].some(option => option.value === chosenService)) {
  serviceField.value = chosenService;
}
