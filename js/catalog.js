// Sample catalog with categories
const CATALOG = [
{id:'v1', title:'Paneer Butter Masala', price:220, cat:'veg', img:'./images/paneer.jpg'},
{id:'v2', title:'Veg Thali', price:180, cat:'veg', img:'assets/thali.jpg'},
{id:'n1', title:'Chicken Biryani', price:260, cat:'nonveg', img:'./images/biryani.jpg'},
{id:'n2', title:'Mutton Curry', price:350, cat:'nonveg', img:'./images/mutton.jpg'},
{id:'p1', title:'Margherita Pizza', price:420, cat:'pizza', img:'./images/pizza.jpg'},
{id:'p2', title:'Pepperoni Role', price:320, cat:'pizza', img:'./images/role.jpg'},
{id:'b1', title:'Chocolate Icecream', price:120, cat:'bakery', img:'./images/icecream.jpg'},
{id:'b2', title:'Blueberry Muffin', price:90, cat:'bakery', img:'./images/muffin.jpg'}
];

function renderCategory(cat){
const grid = document.getElementById('productGrid');
if(!grid) return;
grid.innerHTML = '';
const items = CATALOG.filter(i=> i.cat === cat);
items.forEach(it=>{
const col = document.createElement('div'); col.className='col-12 col-md-6 col-lg-4';
col.innerHTML = `
<div class="card product-card h-100">
<img src="${it.img}" class="card-img-top" alt="${it.title}">
<div class="card-body d-flex flex-column">
<h5 class="card-title">${it.title}</h5>
<p class="mb-2">₹ ${it.price}</p>
<div class="mt-auto card-actions">
<input type="number" min="1" value="1" class="form-control qty-input" style="width:90px">
<button class="btn btn-primary addBtn">Add</button>
<button class="btn btn-outline-secondary detailsBtn">Details</button>
</div>
</div>
</div>
`;
grid.appendChild(col);
col.querySelector('.addBtn').addEventListener('click', ()=>{
const qty = parseInt(col.querySelector('.qty-input').value) || 1;
addToCart(it, qty);
});
});
}


// render popular on home
if(document.getElementById('productGrid') && window.location.pathname.endsWith('home.html')){
// show first 6
const grid = document.getElementById('productGrid');
grid.innerHTML = '';
CATALOG.slice(0,6).forEach(it=>{
const col = document.createElement('div'); col.className='col-12 col-md-6 col-lg-4';
col.innerHTML = `...`;
});
}


// cart helper (shared with cart.js)
function addToCart(item, qty){
const cart = JSON.parse(localStorage.getItem('cart')||'[]');
const idx = cart.findIndex(c=> c.id===item.id);
if(idx>-1) cart[idx].qty += qty;
else cart.push({id:item.id, title:item.title, price:item.price, qty});
localStorage.setItem('cart', JSON.stringify(cart));
alert(`${item.title} added to cart (${qty})`);
// update cart count in navbar if present
const evt = new Event('cartUpdated'); window.dispatchEvent(evt);
}


window.addEventListener('cartUpdated', ()=>{
const el =