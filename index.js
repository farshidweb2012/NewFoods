const url = "https://www.themealdb.com/api/json/v1/1/search.php?s";
//get data from server
let foodList = [];
let cart = [];
let modalDiv = document.querySelector("modalContent");
let cartIcon = document.getElementById("cartICon");
let modal = document.querySelector(".cartModal");
let theadRow = document.getElementById("theadRow");
let flagFilter = false;

async function fetchData() {
  try {
    const response = await fetch(
      "https://www.themealdb.com/api/json/v1/1/search.php?s",
    );
    if (!response.ok) {
      throw new Error("Error in fetch data ");
    }
    const data = await response.json();

    foodList = data.meals.map((food) => {
      // price between 50 and 60 inclusive
      food.price = Math.floor(Math.random() * (60 - 50 + 1)) + 50;
      return food;
    });

    //display foods  in dom
    renderDataToDom(foodList);
  } catch (error) {
    console.log(error);
  }
}

function renderDataToDom(foods) {
  const cardContainer = document.querySelector(".card-container");
  cardContainer.innerHTML = "";
  foods.map((food, index) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.setAttribute("id", `card-${index}`);
    card.innerHTML = `
     <img   
            style="width: 100%; height: 80%;overflow: hidden;"
            src="${food.strMealThumb}"
            alt="foodImageNot found"
          />
          <p> ${food.strMeal}</p>
          <span>${ConverNumbersToPersian(food.price)}$</span>
          <button onclick='addToCart(${JSON.stringify(food)})' id="addTocard">افزودن به سبد</button>
   `;
    cardContainer.appendChild(card);
  });
}
///////add to cart function

function addToCart(food) {
  const savedCart = loadUserCart();
  const existingItemIndex = savedCart.findIndex(
    (item) => item.id === food.idMeal,
  );

  if (existingItemIndex !== -1) {
    // If the item already exists in the cart, update its quantity
    savedCart[existingItemIndex].quantity += 1;
  } else {
    savedCart.push({
      id: food.idMeal,
      foodName: food.strMeal,
      image: food.strMealThumb,
      price: food.price,
      quantity: 1,
    });
  }

  // persist changes to the global cart and localStorage
  cart = savedCart;
  console.log(cart);
  saveUserCart();
  updateCart();
} ////////////////save cart to local storage function
function saveUserCart() {
  const username = localStorage.getItem("loggedInUser");
  localStorage.setItem(`cart_${username}`, JSON.stringify(cart));
}

//////////////////////////updateCart()
function updateCart() {
  const cartCount = document.getElementById("cartCount");
  const cart = loadUserCart();
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = totalItems;
}
/////////////////////load  cart from localStorage
function loadUserCart() {
  const username = localStorage.getItem("loggedInUser");
  const savedCart = JSON.parse(localStorage.getItem(`cart_${username}`)) || [];

  // keep global cart in sync with stored cart
  cart = savedCart;
  return savedCart;
}

/////////////////convert numbers to persian function
function ConverNumbersToPersian(number) {
  const farsiDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return number
    .toString()
    .replace(/\d/g, (digit) => farsiDigits[Number(digit)]);
}
////////////////manage auth section function
function manageAuthSection() {
  const userAuth = document.querySelector(".Authsection");
  const token = localStorage.getItem("token");
  const username = JSON.parse(localStorage.getItem("loggedInUser"))?.username;
  if (token) {
    userAuth.style.display = "flex";
    userAuth.innerHTML = `
          <i id='userDetails' class="fa-regular fa-user fa-2x userLogin"> </i>
      <div class="userDropdown ">
            <div
              style="
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 1rem;
              "
            >
              <i  class="fa-solid fa-user"></i>
              <p>${username}</p>
            </div>
            <div style="
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 1rem;
              "
            >
              <i class="fa-solid fa-right-from-bracket"></i>
               <a href='./index.html' id='logoutLink'> <p>خروج</p></a>
            </div>
          </div>
        `;
    document.getElementById("userDetails").addEventListener("click", () => {
      const userDropdown = document.querySelector(".userDropdown");
      userDropdown.classList.toggle("hiddenuserDropdown");
    });
    document.getElementById("logoutLink").addEventListener("click", () => {
      localStorage.removeItem("token");
      localStorage.removeItem("loggedInUser");
      manageAuthSection();
    });
  } else {
    userAuth.style.display = "block";
    userAuth.innerHTML = `
       <div class="authLinks">
         <a href="http://127.0.0.1:5500/login/login.html" class="loginLink">ورود</a>    |
      <a href="http://127.0.0.1:5500/signup/signup.html" class="registerLink">ثبت نام</a>
       </div>
      
    `;
  }
}
function renderCartModal() {
  const TableContent = document.querySelector(".cartDetailsModal");
  const cart = loadUserCart();

  if (!modal) return;

  if (cart.length === 0) {
    theadRow.innerHTML = "";
    TableContent.innerHTML = `
      <h3>سبد خرید شما خالی است</h3>
    `;
    return;
  } else {
    theadRow.innerHTML = `
      <tr class="tableHead">
              <th>تصویر</th>
              <th class="cell">نام</th>
              <th class="cell">قیمت</th>
              <th class="cell">تعداد</th>
              <th class="cell">مجموع قیمت</th>
              <th class="cell">عملیات</th>
            </tr>
    `;
  }

  TableContent.innerHTML = "";
  cart.forEach((food) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><img style="width: 5rem; height: 5rem; border-radius: 50%;" src="${food.image}" alt="ProductImage"></td>
      <td>${food.foodName}</td>
      <td>${food.price}$</td>
      <td>${food.quantity}</td>
      <td>${food.quantity * food.price}</td>
      <td>
        <div class="action-buttons">
          <button id='addMinesBtn' class='mines' onclick="changeQuantity(${food.id}, -1)">-</button>
          <span>${food.quantity}</span>
          <button id='addMinesBtn' class='add' onclick="changeQuantity( ${food.id}, 1)">+</button>
        </div>
      </td>
    `;
    TableContent.appendChild(tr);
  });
}

cartIcon.addEventListener("click", () => {
  modal.classList.toggle("toggleModal");
  renderCartModal();
});
document.getElementById("closeModal").addEventListener("click", () => {
  modal.classList.remove("toggleModal");
});
//////////toggle modal

////////change   Quantity
function changeQuantity(foodid, flag) {
  const currentCart = loadUserCart();
  const clickedFoodIndex = currentCart.findIndex(
    (item) => parseInt(item.id) === parseInt(foodid),
  );
  if (clickedFoodIndex === -1) return;
  const clickedFood = currentCart[clickedFoodIndex];
  const nextQuantity = clickedFood.quantity + flag;

  if (nextQuantity <= 0) {
    currentCart.splice(clickedFoodIndex, 1);
  } else {
    clickedFood.quantity = nextQuantity;
  }
  cart = currentCart;
  saveUserCart();
  updateCart();
  renderCartModal();
}

///
document.querySelector(".search-btn").addEventListener("click", () => {
  let searchInput = document.querySelector(".inputSearch").value.trim();
  serchByinput(searchInput);
});

async function serchByinput(inputValue) {
  try {
    const response = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${inputValue}`,
    );
    const data = await response.json();

    let foods = data.meals.map((food) => {
      // price between 50 and 60 inclusive
      food.price = Math.floor(Math.random() * (60 - 50 + 1)) + 50;

      return food;
    });
    renderDataToDom(foods);
  } catch (error) {
    console.log(error);
  }
}
//////
document.querySelector(".inputSearch").addEventListener("blur", (e) => {
  serchByinput(e.target.value.trim());
});

//////add border red to region when selected
document.querySelectorAll(".country-image").forEach((countryImg) => {
  countryImg.addEventListener("click", (e) => {
    document.querySelectorAll(".country-image").forEach((image) => {
      image.classList.remove("active");
    });

    e.currentTarget.classList.add("active");
  });
});
//////

//////////////////filter By region
const CountryList = document.querySelectorAll(".country");
CountryList.forEach((Country) => {
  Country.addEventListener("click", (e) => {
    const areaValue = e.target.parentElement.dataset.region;

    filterFoods(areaValue, "a");
  });
});

//////////filter by ingrediant
document
  .getElementById("filterByIngridiant")
  .addEventListener("change", (e) => {
    const inputvalue = e.target.value;
    filterFoods(inputvalue, "i");
  }); /////filter by Category
document.getElementById("filterBycategory").addEventListener("change", (e) => {
  const inputCategory = e.target.value;
  filterFoods(inputCategory, "c");
});
/////////
document.getElementById("clearFilter").addEventListener("click", () => {
  document.querySelector(".inputSearch").value = "";
  document.getElementById("filterByIngridiant").value = "";
  document.getElementById("filterBycategory").value = "";
  document.querySelectorAll(".country-image.active").forEach((image) => {
    image.classList.remove("active");
  });
 
  fetchData();
});
/////////////filter foods
async function filterFoods(value, type) {
  try {
    let url;
    switch (type) {
      case "i":
        url = `https://www.themealdb.com/api/json/v1/1/filter.php?i=${value}`;
        break;

      case "c":
        url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${value}`;
        break;
      case "a":
        url = `https://www.themealdb.com/api/json/v1/1/filter.php?a=${value}`;
        break;
      default:
        url = "https://www.themealdb.com/api/json/v1/1/search.php?s";

        break;
    }
    const res = await fetch(url);
    const data = await res.json();
    const foods = (data.meals || []).map((food) => {
      food.price = Math.floor(Math.random() * (60 - 50 + 1)) + 50;
      return food;
    });

    renderDataToDom(foods);
  } catch (error) {
    console.group(error);
  }
}

/////////end of show cart in modal
manageAuthSection();
window.addEventListener("load", () => {
  fetchData();
  manageAuthSection();
  updateCart();
});


