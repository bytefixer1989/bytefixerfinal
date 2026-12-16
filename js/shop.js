(()=>{
 const grid=document.querySelector('.items'),cards=[...grid.children];
 const [query,category,sort]=document.querySelectorAll('.tools > *');
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s-]/g,'');
 function refresh(){
  let count=0;
  for(const item of [...cards].sort((a,b)=>sort.value*(a.dataset.price-b.dataset.price))){
   item.hidden=!!((category.value && item.dataset.cat!==category.value)||!norm(item.textContent).includes(norm(query.value)));
   if(!item.hidden)count++;
   grid.append(item);
  }
  document.querySelector('.total').textContent=count?count+(count===1?' προϊόν':' προϊόντα'):'Δεν βρέθηκαν προϊόντα. Άλλαξε την κατηγορία ή την αναζήτηση.';
 }
 document.querySelector('.tools').addEventListener('input',refresh);
 refresh();
})();
(()=>{
 const view=document.querySelector('.viewer');
 document.querySelectorAll('.photo').forEach(button=>button.onclick=()=>{
  const img=button.querySelector('img');
  view.querySelector('h2').textContent=img.alt;
  view.querySelector('img').src=img.src;
  view.querySelector('img').alt=img.alt;
  view.showModal();
 });
})();
