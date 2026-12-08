(function () {
  'use strict';

  var root = document.documentElement;
  var storageKey = 'curryngrill-theme';
  var cartKey = 'curryngrill-cart-v1';
  var serviceKey = 'curryngrill-service';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var themeButtons = document.querySelectorAll('.theme-toggle');
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var themeTransitioning = false;

  function currentTheme() {
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function updateThemeControls(theme) {
    var label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    themeButtons.forEach(function (button) {
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    });
    if (themeColor) {
      themeColor.setAttribute('content', theme === 'dark' ? '#12100e' : '#f3ede2');
    }
  }

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    if (persist !== false) {
      try {
        localStorage.setItem(storageKey, theme);
      } catch (error) { }
    }
    updateThemeControls(theme);
  }

  function revealRadius(x, y) {
    return Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
  }

  function finishThemeTransition() {
    themeTransitioning = false;
    themeButtons.forEach(function (button) {
      button.removeAttribute('aria-busy');
    });
  }

  function toggleTheme(origin) {
    var theme = currentTheme();
    var next = theme === 'dark' ? 'light' : 'dark';

    if (!origin || !document.startViewTransition || reduceMotion.matches) {
      applyTheme(next);
      return;
    }

    if (themeTransitioning) return;

    var expanding = theme === 'light';
    var x = origin.x;
    var y = origin.y;
    var radius = revealRadius(x, y);

    themeTransitioning = true;
    themeButtons.forEach(function (button) {
      button.setAttribute('aria-busy', 'true');
    });
    window.setTimeout(finishThemeTransition, 1000);

    try {
      var transition = document.startViewTransition(function () {
        applyTheme(next);
      });

      transition.ready
        .then(function () {
          root.animate(
            expanding
              ? {
                clipPath: [
                  'circle(0px at ' + x + 'px ' + y + 'px)',
                  'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'
                ]
              }
              : {
                clipPath: [
                  'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)',
                  'circle(0px at ' + x + 'px ' + y + 'px)'
                ]
              },
            {
              duration: 600,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: expanding
                ? '::view-transition-new(root)'
                : '::view-transition-old(root)'
            }
          );
        })
        .catch(function () { });

      transition.finished.then(finishThemeTransition, finishThemeTransition);
    } catch (error) {
      applyTheme(next);
      finishThemeTransition();
    }
  }

  themeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var rect = button.getBoundingClientRect();
      toggleTheme({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      });
    });
  });

  updateThemeControls(currentTheme());

  var systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  function onSystemThemeChange(event) {
    var saved = null;
    try {
      saved = localStorage.getItem(storageKey);
    } catch (error) { }
    if (!saved) {
      applyTheme(event.matches ? 'dark' : 'light', false);
    }
  }

  if (systemTheme.addEventListener) {
    systemTheme.addEventListener('change', onSystemThemeChange);
  } else if (systemTheme.addListener) {
    systemTheme.addListener(onSystemThemeChange);
  }

  var header = document.getElementById('order-header');
  var scrollQueued = false;

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 16);
    scrollQueued = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(updateHeader);
    }
  }, { passive: true });

  updateHeader();

  var categories = [
    {
      id: 'appetizers',
      name: 'Appetizers',
      note: 'Crisp, golden and made for sharing.'
    },
    {
      id: 'tandoor',
      name: 'From the Tandoor',
      note: 'Live fire, clay oven, smoke.'
    },
    {
      id: 'chicken',
      name: 'Chicken Speciality',
      note: 'Slow-simmered North Indian classics.'
    },
    {
      id: 'lamb',
      name: 'Lamb Speciality',
      note: 'Rich, slow-cooked and deeply spiced.'
    },
    {
      id: 'vegetables',
      name: 'Lentils & Vegetables',
      note: 'Vegetarian dishes with real depth.'
    },
    {
      id: 'paneer',
      name: 'Paneer Dishes',
      note: 'Soft paneer, creamy gravies.'
    },
    {
      id: 'biryani',
      name: 'Biryani',
      note: 'Layered basmati, sealed and slow-cooked.'
    },
    {
      id: 'bread',
      name: 'Bread from Tandoor',
      note: 'Hand-rolled and baked to order.'
    },
    {
      id: 'seafood',
      name: 'Seafood',
      note: 'Coastal flavours from the tandoor and kitchen.'
    },
    {
      id: 'desserts',
      name: 'Desserts',
      note: 'A sweet finish to the table.'
    },
    {
      id: 'lunch',
      name: 'Lunch Special',
      note: 'Served with all the accompaniments.'
    }
  ];

  var items = [
    { id: 'samosa', cat: 'appetizers', name: 'Samosa', price: 6, desc: 'Crispy, golden pastry stuffed with a spiced potato and pea filling, served with tangy chutneys.', image: 'samosa.jpg' },
    { id: 'vegetable-pakora', cat: 'appetizers', name: 'Vegetable Pakora', price: 17, desc: 'Crunchy, deep-fried fritters made with assorted vegetables coated in a spiced gram flour batter.', image: 'pakora.jpg' },
    { id: 'chicken-65', cat: 'appetizers', name: 'Chicken 65', price: 19, desc: 'A fiery South Indian fried chicken dish, marinated in bold spices, curry leaves and yogurt, delivering a crispy and flavourful bite.', image: 'official-chicken-65.jpg' },
    { id: 'onion-bhaji', cat: 'appetizers', name: 'Onion Bhaji', price: 10, desc: 'Crunchy, deep-fried fresh onion coated in a spiced gram flour batter.', image: 'pakora.jpg' },
    { id: 'chilli-paneer', cat: 'appetizers', name: 'Chilli Paneer', price: 19, desc: 'Crisp batter-fried paneer tossed in a slightly sweet, spicy, hot and tangy chilli sauce.', image: 'paneer-tikka.jpg' },
    { id: 'fish-pakoda', cat: 'appetizers', name: 'Fish Pakoda', price: 18, desc: 'Crispy spiced fish fritters served with tartar sauce.', image: 'fish-tikka.jpg' },

    { id: 'tandoori-chicken', cat: 'tandoor', name: 'Tandoori Chicken', price: 18, desc: 'Juicy, bone-in chicken marinated in yogurt and spices, roasted in a tandoor for a smoky, charred flavour.', image: 'official-tandoori-chicken.jpg', options: [{ label: 'Half (4 pcs)', price: 18 }, { label: 'Full (6 pcs)', price: 24 }] },
    { id: 'chicken-tikka', cat: 'tandoor', name: 'Chicken Tikka', price: 19.99, desc: 'Boneless chicken chunks marinated in spiced yogurt, grilled to perfection and served with mint chutney.', image: 'official-chicken-tikka.jpg' },
    { id: 'malai-chicken-tikka', cat: 'tandoor', name: 'Malai Chicken Tikka', price: 19.99, desc: 'Creamy, mildly spiced chicken kebabs marinated with cheese, yogurt and cardamom.', image: 'official-chicken-tikka.jpg' },
    { id: 'chicken-hara-bhara', cat: 'tandoor', name: 'Chicken Hara Bhara', price: 19.99, desc: 'Chicken marinated with fresh herbs, spinach and coriander, giving it a vibrant green colour and refreshing taste.', image: 'official-chicken-65-alt.jpg' },
    { id: 'lamb-sheek-kebab', cat: 'tandoor', name: 'Lamb Sheek Kebab', price: 20.99, desc: 'Lamb mixed with aromatic spices, skewered and grilled for a smoky, juicy bite.', image: 'seekh-kebab.jpg' },
    { id: 'tandoori-lamb-chop', cat: 'tandoor', name: 'Tandoori Lamb Chop', price: 33, desc: 'Succulent lamb chops marinated with bold Indian spices, slow-cooked in a tandoor for a smoky, tender bite.', image: 'lamb-chops.jpg' },
    { id: 'paneer-tikka', cat: 'tandoor', name: 'Paneer Tikka', price: 19, desc: 'Soft paneer cubes marinated in spiced yogurt, charred in a tandoor and served with chutney.', image: 'paneer-tikka.jpg' },
    { id: 'paneer-malai-tikka', cat: 'tandoor', name: 'Paneer Malai Tikka', price: 19, desc: 'Creamy and mildly spiced paneer kebabs infused with yogurt and cashew paste for a delicate, rich flavour.', image: 'paneer-tikka.jpg' },
    { id: 'soya-chaap', cat: 'tandoor', name: 'Soya Chaap', price: 18, desc: 'Protein-rich soya chaap marinated in traditional tandoori spices, grilled to smoky perfection.', image: 'paneer-tikka.jpg', options: [{ label: 'Malai', price: 18 }, { label: 'Achari', price: 18 }, { label: 'Roasted', price: 18 }] },
    { id: 'gilafi-seekh-kebab', cat: 'tandoor', name: 'Gilafi Seekh Kebab', price: 19.99, desc: 'Chicken mince with ginger, garlic, chopped bell pepper and cardamom flavour.', image: 'seekh-kebab.jpg' },

    { id: 'butter-chicken', cat: 'chicken', name: 'Butter Chicken', price: 19.99, desc: 'Tender tandoori chicken simmered in a rich, creamy tomato-butter sauce with a perfect balance of spices.', image: 'dish-butter-chicken.jpg' },
    { id: 'chicken-rara', cat: 'chicken', name: 'Chicken Rara', price: 19.99, desc: 'Hearty North Indian dish with succulent chicken cooked in a thick, spiced gravy with minced chicken for extra depth.', image: 'chicken-curry.jpg' },
    { id: 'chicken-salan', cat: 'chicken', name: 'Chicken Salan', price: 19.99, desc: 'Flavourful Hyderabadi-style chicken curry with a tangy, nutty gravy made with tamarind, coconut and peanuts.', image: 'official-curry.jpg' },
    { id: 'chicken-korma', cat: 'chicken', name: 'Chicken Korma', price: 19.99, desc: 'Royal Mughlai dish with chicken slow-cooked in a creamy, fragrant sauce made of cashews, yogurt and aromatic spices.', image: 'korma.jpg' },
    { id: 'murg-musallam', cat: 'chicken', name: 'Murg Musallam', price: 24, desc: 'Half chicken marinated in a rich blend of yogurt, nuts and saffron, then slow-cooked to perfection.', image: 'official-tandoori-platter.jpg' },
    { id: 'chicken-tikka-masala', cat: 'chicken', name: 'Chicken Tikka Masala', price: 19.99, desc: 'Boneless chicken cooked and simmered in a rich, creamy tomato-based sauce flavoured with garam masala.', image: 'official-butter-chicken.jpg' },

    { id: 'peshawari-lamb-chop-masala', cat: 'lamb', name: 'Peshawari Lamb Chop Masala', price: 26, desc: 'Smoky tandoori lamb chops slow-cooked in a robust, spiced tomato-based masala with a hint of cream.', image: 'lamb-masala.jpg' },
    { id: 'nalli-nihari', cat: 'lamb', name: 'Nalli Nihari', price: 26, desc: 'A slow-cooked mutton stew with bone marrow, infused with aromatic spices, creating a rich and deeply flavourful dish.', image: 'lamb-masala.jpg' },
    { id: 'mutton-bhuna', cat: 'lamb', name: 'Mutton Bhuna', price: 21.99, desc: 'Tender mutton pieces cooked with caramelised onions, tomatoes and whole spices for a thick, intense masala.', image: 'lamb-masala.jpg', options: [{ label: 'Lamb', price: 21.99 }, { label: 'Goat', price: 21.99 }] },
    { id: 'mutton-korma', cat: 'lamb', name: 'Mutton Korma', price: 21.99, desc: 'Nawabi delicacy with mutton braised in a velvety gravy of yogurt, nuts and saffron, full of royal flavours.', image: 'korma.jpg', options: [{ label: 'Lamb', price: 21.99 }, { label: 'Goat', price: 21.99 }] },
    { id: 'lamb-saag', cat: 'lamb', name: 'Lamb Saag', price: 21.99, desc: 'Lamb simmered in a vibrant spinach sauce infused with ginger, garlic, onions and warm spices.', image: 'palak-paneer.jpg' },
    { id: 'crispy-ginger-lamb', cat: 'lamb', name: 'Crispy Ginger Lamb with Brown Rice', price: 26, desc: 'Tender slices of lamb sautéed with fresh ginger, onion, garlic and bell peppers, tossed in a sweet and tangy spiced sauce.', image: 'lamb-masala.jpg' },
    { id: 'lamb-tikka-masala', cat: 'lamb', name: 'Lamb Tikka Masala', price: 22.99, desc: 'Lamb cooked with bell pepper and Indian spices.', image: 'lamb-masala.jpg' },
    { id: 'sikandari-raan', cat: 'lamb', name: 'Sikandari Raan', price: 90.99, desc: 'A historical dish from India inspired by Alexander the Great’s visit — a tender lamb leg marinated in a blend of spices and slow-cooked to perfection. Please order one day earlier.', image: 'lamb-chops.jpg' },

    { id: 'dal-bukhara', cat: 'vegetables', name: 'Dal Bukhara', price: 18, desc: 'Slow-cooked black lentils simmered overnight in a rich, buttery tomato gravy for a velvety texture and deep flavour.', image: 'dal-makhani.jpg' },
    { id: 'barwan-mirch-ka-salan', cat: 'vegetables', name: 'Barwan Mirch Ka Salan', price: 19, desc: 'Stuffed peppers cooked in a tangy, nutty Hyderabadi-style curry with peanuts, sesame and tamarind.', image: 'official-curry.jpg' },
    { id: 'jackfruit-salan', cat: 'vegetables', name: 'Jackfruit Salan', price: 20, desc: 'Tender jackfruit chunks cooked in a spicy, tangy gravy with tamarind, coconut and aromatic spices.', image: 'official-curry.jpg' },
    { id: 'bhindi-do-pyaza', cat: 'vegetables', name: 'Bhindi Do Pyaza', price: 18, desc: 'Stir-fried okra with caramelised onions, tomatoes and whole spices, creating a flavourful and slightly crispy texture.', image: 'official-okra.jpg' },
    { id: 'tawa-sabzi', cat: 'vegetables', name: 'Tawa Sabzi', price: 18, desc: 'A medley of seasonal vegetables tossed in aromatic spices and cooked on a flat griddle for a smoky, rich flavour.', image: 'veg-thali.jpg' },
    { id: 'aloo-gobi', cat: 'vegetables', name: 'Aloo Gobi', price: 18, desc: 'A classic North Indian dish with potatoes and cauliflower stir-fried with turmeric, cumin and garam masala.', image: 'veg-thali.jpg' },

    { id: 'paneer-makhani', cat: 'paneer', name: 'Paneer Makhani', price: 18.99, desc: 'Soft paneer cubes simmered in a creamy, buttery tomato sauce with a hint of sweetness and mild spices.', image: 'paneer-masala.jpg' },
    { id: 'paneer-lababdar', cat: 'paneer', name: 'Paneer Lababdar', price: 18.99, desc: 'A rich and flavourful paneer dish cooked in a spiced tomato and cashew gravy with a touch of cream.', image: 'paneer-masala.jpg' },
    { id: 'khadi-paneer', cat: 'paneer', name: 'Khadi Paneer', price: 18.99, desc: 'Paneer cooked with double the onions, blended with tomatoes and whole spices for a sweet and tangy taste.', image: 'paneer-masala.jpg' },
    { id: 'palak-paneer', cat: 'paneer', name: 'Palak Paneer', price: 18.99, desc: 'Creamy spinach purée cooked with soft paneer cubes and mild spices for a nutritious and flavourful dish.', image: 'palak-paneer.jpg' },
    { id: 'shahi-paneer', cat: 'paneer', name: 'Shahi Paneer', price: 18.99, desc: 'A royal Mughlai dish with paneer in a silky, saffron-infused cashew and cream gravy, mildly sweet and aromatic.', image: 'paneer-masala.jpg' },

    { id: 'chicken-biryani', cat: 'biryani', name: 'Chicken Biryani', price: 21.99, desc: 'Fragrant basmati rice layered with tender, spiced chicken, caramelised onions and aromatic whole spices, slow-cooked to perfection.', image: 'dish-biryani.jpg' },
    { id: 'mutton-biryani', cat: 'biryani', name: 'Mutton Biryani', price: 22.99, desc: 'Juicy, slow-cooked mutton infused with saffron, yogurt and rich spices, layered with fragrant basmati rice and sealed for deep flavour.', image: 'dish-biryani.jpg' },
    { id: 'jackfruit-biryani', cat: 'biryani', name: 'Jackfruit Biryani', price: 20.99, desc: 'A vegetarian delight with tender jackfruit pieces marinated in spices, layered with aromatic basmati rice and cooked dum-style.', image: 'official-biryani-alt.jpg' },
    { id: 'prawns-biryani', cat: 'biryani', name: 'Prawns Biryani', price: 23.99, desc: 'Succulent prawns cooked in a spiced, fragrant gravy, layered with saffron-infused rice and slow-cooked for a burst of coastal flavours.', image: 'official-biryani.jpg' },
    { id: 'steamed-rice', cat: 'biryani', name: 'Steamed Rice', price: 6, desc: 'Long grain basmati steamed to perfection.', image: 'steamed-rice.jpg' },
    { id: 'brown-rice', cat: 'biryani', name: 'Brown Rice', price: 10, desc: '', image: 'brown-rice.jpg' },

    { id: 'spinach-naan-cheese', cat: 'bread', name: 'Spinach Naan Cheese', price: 7, desc: 'Stuffed with melted cheese and spiced with green chillies, offering a deliciously spicy and cheesy bite.', image: 'official-naan.jpg' },
    { id: 'pudina-naan', cat: 'bread', name: 'Pudina Naan', price: 4, desc: 'Soft naan infused with fresh mint, adding a refreshing and fragrant twist.', image: 'naan.jpg' },
    { id: 'tandoori-roti', cat: 'bread', name: 'Tandoori Roti', price: 3, desc: 'Whole wheat unleavened flatbread cooked in a tandoor, slightly crisp and earthy in flavour.', image: 'naan.jpg' },
    { id: 'triangle-butter-paratha', cat: 'bread', name: 'Triangle Butter Paratha (2 pcs)', price: 10, desc: 'A multi-layered, crispy and buttery paratha folded into a triangle for extra flakiness and rich texture.', image: 'official-paratha.jpg' },
    { id: 'butter-naan', cat: 'bread', name: 'Butter Naan', price: 4, desc: '', image: 'official-naan.jpg' },
    { id: 'lachha-paratha', cat: 'bread', name: 'Lachha Paratha', price: 4, desc: '', image: 'official-paratha.jpg' },
    { id: 'chilli-lachha-paratha', cat: 'bread', name: 'Chilli Lachha Paratha', price: 4, desc: '', image: 'official-paratha.jpg' },
    { id: 'naan', cat: 'bread', name: 'Naan', price: 3, desc: '', image: 'official-naan.jpg' },
    { id: 'garlic-naan', cat: 'bread', name: 'Garlic Naan', price: 4, desc: '', image: 'official-naan.jpg' },
    { id: 'tandoori-butter-roti', cat: 'bread', name: 'Tandoori Butter Roti', price: 3.5, desc: '', image: 'naan.jpg' },

    { id: 'grilled-salmon', cat: 'seafood', name: 'Grilled Salmon with Lemon (6oz) Butter Sauce', price: 26, desc: 'Grilled salmon with lemon butter sauce, served with brown rice.', image: 'grilled-salmon.jpg' },
    { id: 'malvani-fish-curry', cat: 'seafood', name: 'Malvani Fish Curry', price: 28, desc: 'Coastal fish curry served with brown rice.', image: 'official-curry.jpg', options: [{ label: 'Halibut', price: 28 }, { label: 'Basa', price: 19 }] },
    { id: 'fish-tikka', cat: 'seafood', name: 'Fish Tikka', price: 18, desc: 'Basa fish marinated in Indian spices and cooked in the clay oven.', image: 'fish-tikka.jpg' },
    { id: 'jumbo-crispy-prawn', cat: 'seafood', name: 'Jumbo Crispy Prawn (8 pcs)', price: 26, desc: 'Large prawns coated in a spiced batter, deep-fried until golden and crispy, served with a zesty dip.', image: 'prawn-fry.jpg' },
    { id: 'prawns-coconut-curry', cat: 'seafood', name: 'Prawns Coconut Curry', price: 24, desc: 'Goan-style prawn curry with coconut milk, made with king prawns.', image: 'prawn-curry.jpg' },

    { id: 'gulab-jamun', cat: 'desserts', name: 'Gulab Jamun with Ice Cream', price: 10, desc: '', image: 'gulab-jamun.jpg' },
    { id: 'rasmalai', cat: 'desserts', name: 'Rasmalai', price: 6, desc: '', image: 'rasmalai.jpg' },
    { id: 'gajar-halwa', cat: 'desserts', name: 'Gajar ka Halwa', price: 8, desc: '', image: 'gajar-halwa.jpg' },
    { id: 'chocolate-brownie', cat: 'desserts', name: 'Chocolate Brownie', price: 10, desc: '', image: 'brownie.jpg' },

    { id: 'lunch-veg-thali', cat: 'lunch', name: 'Lunch Veg Thali', price: 19, desc: 'Three chef special curries, vegetable pakora, raita, pulao rice, onion salad, naan and dessert.', image: 'veg-thali.jpg' },
    { id: 'lunch-non-veg-thali', cat: 'lunch', name: 'Lunch Non Veg Thali', price: 20, desc: 'Two chef special curries, two pieces of tandoori chicken, onion salad, raita, papad, pulao rice, naan and dessert.', image: 'thali.jpg' },
    { id: 'mahabali-veg-thali', cat: 'lunch', name: 'Mahabali Special Veg Thali', price: 22, desc: 'Three Mahabali special curries, one signature dish, vegetable pakora, naan, rice and dessert.', image: 'official-thali.jpg' },
    { id: 'mahabali-non-veg-thali', cat: 'lunch', name: 'Mahabali Special Non Veg Thali', price: 23, desc: 'Three Mahabali special curries, one signature dish, two pieces of tandoori chicken, naan, rice and dessert.', image: 'official-thali-alt.jpg' },
    { id: 'tawa-aloo-paratha', cat: 'lunch', name: 'Tawa Aloo Paratha', price: 16, desc: 'A combination of two parathas served with curd and butter.', image: 'dish-paratha.jpg' }
  ];

  var officialOrderUrl = 'https://app.heyeats.shop/store/curry-n-grill-east-indian-bistro-ltd/shop/';

  var menuSections = document.getElementById('menu-sections');
  var categoryNav = document.getElementById('category-nav');
  var searchInput = document.getElementById('menu-search');
  var searchStatus = document.querySelector('[data-search-status]');
  var searchClear = document.querySelector('[data-clear-search]');
  var serviceNote = document.querySelector('[data-service-note]');
  var searchQuery = '';
  var cartDrawer = document.getElementById('cart-drawer');
  var cartBody = document.getElementById('cart-body');
  var cartFoot = document.getElementById('cart-foot');
  var cartButton = document.querySelector('.cart-button');
  var mobileCartBar = document.getElementById('mobile-cart-bar');
  var itemModal = document.getElementById('item-modal');
  var itemModalContent = document.getElementById('item-modal-content');
  var toast = document.getElementById('toast');
  var toastTimer = null;
  var cart = loadCart();
  var service = loadService();
  var checkoutStep = 'cart';
  var checkoutDetails = null;
  var activeItem = null;
  var activeOption = null;
  var activeQty = 1;
  var lastFocused = null;
  var modalLastFocused = null;

  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function money(value) {
    return '$' + Number(value).toFixed(2);
  }

  function loadCart() {
    try {
      var saved = JSON.parse(localStorage.getItem(cartKey) || '[]');
      if (!Array.isArray(saved)) return [];
      return saved.filter(function (line) {
        return line && line.id && line.qty > 0 && typeof line.price === 'number';
      });
    } catch (error) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(cartKey, JSON.stringify(cart));
    } catch (error) { }
  }

  function loadService() {
    try {
      var saved = localStorage.getItem(serviceKey);
      return saved === 'delivery' ? 'delivery' : 'pickup';
    } catch (error) {
      return 'pickup';
    }
  }

  function saveService(value) {
    try {
      localStorage.setItem(serviceKey, value);
    } catch (error) { }
  }

  function cartCount() {
    return cart.reduce(function (total, line) {
      return total + line.qty;
    }, 0);
  }

  function cartTotal() {
    return cart.reduce(function (total, line) {
      return total + line.price * line.qty;
    }, 0);
  }

  function itemById(id) {
    return items.find(function (item) {
      return item.id === id;
    });
  }

  function categoryById(id) {
    return categories.find(function (category) {
      return category.id === id;
    });
  }

  function itemImage(item) {
    return 'assets/images/' + item.image;
  }

  function matchesSearch(item, category) {
    if (!searchQuery) return true;
    var haystack = (item.name + ' ' + item.desc + ' ' + category.name).toLowerCase();
    return haystack.indexOf(searchQuery.toLowerCase()) !== -1;
  }

  function updateSearchStatus(count) {
    if (!searchStatus) return;
    if (!searchQuery) {
      searchStatus.textContent = '';
      if (searchClear) searchClear.hidden = true;
      return;
    }
    searchStatus.textContent = count + (count === 1 ? ' dish' : ' dishes') + ' matching “' + searchQuery + '”';
    if (searchClear) searchClear.hidden = false;
  }

  function renderMenu() {
    var navHtml = categories.map(function (category) {
      return '<a class="order-nav__link" href="#' + category.id + '" data-category-link="' + category.id + '">' +
        esc(category.name) + '</a>';
    }).join('');

    categoryNav.innerHTML = navHtml;

    var visibleCount = 0;
    var sectionsHtml = categories.map(function (category, index) {
      var categoryItems = items.filter(function (item) {
        return item.cat === category.id && matchesSearch(item, category);
      });

      if (!categoryItems.length) return '';
      visibleCount += categoryItems.length;

      var itemsHtml = categoryItems.map(function (item) {
        var hasOptions = item.options && item.options.length;
        var priceLabel = hasOptions
          ? money(item.options[0].price) + (item.options.length > 1 ? ' – ' + money(item.options[item.options.length - 1].price) : '')
          : money(item.price);
        var descHtml = item.desc ? '<p class="item-card__desc">' + esc(item.desc) + '</p>' : '';

        return '<article class="item-card' + (item.desc ? '' : ' item-card--compact') + '" id="' + item.id + '" data-item-id="' + item.id + '">' +
          '<div class="item-card__content">' +
          '<div class="item-card__top">' +
          '<h4 class="item-card__name">' + esc(item.name) + '</h4>' +
          '<span class="item-card__price">' + priceLabel + '</span>' +
          '</div>' +
          descHtml +
          '<div class="item-card__bottom">' +
          '<span class="item-card__tag">' + (hasOptions ? 'Choose your option' : '') + '</span>' +
          '<button class="item-add" type="button" data-add="' + item.id + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' +
          'Add</button>' +
          '</div>' +
          '</div>' +
          '<div class="item-card__media">' +
          '<img src="' + itemImage(item) + '" alt="' + esc(item.name) + '" width="600" height="450" loading="lazy">' +
          (hasOptions ? '<span class="item-card__options">Options</span>' : '') +
          '</div>' +
          '</article>';
      }).join('');

      return '<section class="menu-section" id="' + category.id + '" data-section="' + category.id + '">' +
        '<header class="menu-section__head">' +
        '<span class="menu-section__index">' + String(index + 1).padStart(2, '0') + '</span>' +
        '<h3>' + esc(category.name) + '</h3>' +
        '<p>' + esc(category.note) + '</p>' +
        '</header>' +
        '<div class="item-grid">' + itemsHtml + '</div>' +
        '</section>';
    }).join('');

    if (!visibleCount) {
      sectionsHtml = '<div class="menu-empty">' +
        '<span class="menu-empty__mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>' +
        '<h3>No dishes found</h3>' +
        '<p>Try a different dish name, ingredient or category.</p>' +
        '<button class="btn btn--outline" type="button" data-clear-search>Clear search</button>' +
        '</div>';
    }

    menuSections.innerHTML = sectionsHtml;
    updateSearchStatus(visibleCount);
  }

  function updateCartIndicators() {
    var count = cartCount();
    var total = cartTotal();

    document.querySelectorAll('[data-cart-count]').forEach(function (element) {
      element.textContent = count;
    });

    document.querySelectorAll('[data-cart-total]').forEach(function (element) {
      element.textContent = money(total);
    });

    if (mobileCartBar) {
      mobileCartBar.hidden = count === 0;
    }

    document.body.classList.toggle('has-cart', count > 0);
  }

  function renderCart() {
    updateCartIndicators();

    if (!cart.length) {
      cartBody.innerHTML = '<div class="cart-empty">' +
        '<span class="cart-empty__mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/></svg></span>' +
        '<h3>Your order is empty</h3>' +
        '<p>Add a few dishes from the menu and they will appear here.</p>' +
        '<button class="btn btn--gold" type="button" data-browse-menu>Browse the menu</button>' +
        '</div>';
      cartFoot.innerHTML = '';
      return;
    }

    if (checkoutStep === 'details') {
      renderCheckoutDetails();
      return;
    }

    if (checkoutStep === 'review') {
      renderCheckoutReview();
      return;
    }

    var linesHtml = cart.map(function (line) {
      var optionText = line.option ? '<p class="cart-item__options">' + esc(line.option) + '</p>' : '';
      var noteText = line.note ? '<p class="cart-item__note">“' + esc(line.note) + '”</p>' : '';
      return '<div class="cart-item" data-line-key="' + esc(line.key) + '">' +
        '<div class="cart-item__media"><img src="' + esc(line.image) + '" alt="" width="64" height="64" loading="lazy"></div>' +
        '<div class="cart-item__main">' +
        '<div class="cart-item__top">' +
        '<span class="cart-item__name">' + esc(line.name) + '</span>' +
        '<span class="cart-item__price">' + money(line.price * line.qty) + '</span>' +
        '</div>' +
        optionText + noteText +
        '<div class="cart-item__bottom">' +
        '<div class="qty" aria-label="Quantity for ' + esc(line.name) + '">' +
        '<button type="button" data-qty="decrease" data-key="' + esc(line.key) + '" aria-label="Decrease quantity"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>' +
        '<span>' + line.qty + '</span>' +
        '<button type="button" data-qty="increase" data-key="' + esc(line.key) + '" aria-label="Increase quantity"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>' +
        '</div>' +
        '<button class="cart-item__remove" type="button" data-remove="' + esc(line.key) + '">Remove</button>' +
        '</div>' +
        '</div>' +
        '</div>';
    }).join('');

    cartBody.innerHTML = linesHtml;

    cartFoot.innerHTML = '<div class="cart-summary">' +
      '<div class="cart-service">' +
      '<span class="cart-service__label">Order type</span>' +
      '<div class="service-toggle service-toggle--compact" role="group" aria-label="Order type">' +
      '<button type="button" class="service-toggle__btn' + (service === 'pickup' ? ' is-active' : '') + '" data-service="pickup" aria-pressed="' + (service === 'pickup' ? 'true' : 'false') + '">Pickup</button>' +
      '<button type="button" class="service-toggle__btn' + (service === 'delivery' ? ' is-active' : '') + '" data-service="delivery" aria-pressed="' + (service === 'delivery' ? 'true' : 'false') + '">Delivery</button>' +
      '</div>' +
      '</div>' +
      '<div class="cart-summary__row"><span>Subtotal</span><span>' + money(cartTotal()) + '</span></div>' +
      '<div class="cart-summary__row cart-summary__row--total"><span>Estimated total</span><strong>' + money(cartTotal()) + '</strong></div>' +
      '<p class="cart-summary__note">' + (service === 'delivery'
        ? 'Delivery fees, minimums and area are confirmed on HeyEats. No payment is collected on this page.'
        : 'Pickup from 2666 Granville St, ready in 20–30 minutes. No payment is collected on this page.') + '</p>' +
      '</div>' +
      '<div class="cart-actions">' +
      '<button class="btn btn--gold btn--block" type="button" data-checkout>Continue to checkout' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' +
      '<button class="btn btn--outline btn--block" type="button" data-browse-menu>Keep browsing</button>' +
      '<div class="cart-actions__secondary">' +
      '<button class="cart-clear" type="button" data-clear-cart>Clear cart</button>' +
      '<a class="cart-heyeats" href="' + officialOrderUrl + '" target="_blank" rel="noopener noreferrer">Order on HeyEats</a>' +
      '</div>' +
      '</div>';
  }

  function renderCheckoutDetails() {
    var current = checkoutDetails || {};
    cartFoot.innerHTML = '';
    cartBody.innerHTML = '<div class="checkout-head">' +
      '<button class="checkout-back" type="button" data-back-cart><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Cart</button>' +
      '<h3>Checkout</h3>' +
      '</div>' +
      '<form class="checkout-form" id="checkout-form" novalidate>' +
      '<div class="field"><label for="checkout-name">Name</label><input id="checkout-name" name="name" type="text" autocomplete="name" required value="' + esc(current.name || '') + '"></div>' +
      '<div class="field"><label for="checkout-phone">Phone</label><input id="checkout-phone" name="phone" type="tel" autocomplete="tel" required value="' + esc(current.phone || '') + '"></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="checkout-service">Order type</label><select id="checkout-service" name="service"><option value="pickup"' + (service === 'pickup' ? ' selected' : '') + '>Pickup</option><option value="delivery"' + (service === 'delivery' ? ' selected' : '') + '>Delivery</option></select></div>' +
      '<div class="field"><label for="checkout-time">Preferred time</label><input id="checkout-time" name="time" type="time" value="' + esc(current.time || '') + '"></div>' +
      '</div>' +
      '<div class="field"><label for="checkout-notes">Notes for the kitchen</label><textarea id="checkout-notes" name="notes" placeholder="Allergies, spice level or special instructions">' + esc(current.notes || '') + '</textarea></div>' +
      '<p class="checkout-service-note" data-checkout-service-note>' + (service === 'delivery'
        ? 'Delivery address, fees and timing are collected on HeyEats.'
        : 'Pickup from 2666 Granville St. Your pickup time is confirmed on HeyEats.') + '</p>' +
      '<div class="checkout-note"><strong>This is a preview.</strong> Your details stay in this browser. Nothing is submitted and no payment is taken here.</div>' +
      '<button class="btn btn--gold btn--block" type="submit">Review your order</button>' +
      '</form>';

    var form = document.getElementById('checkout-form');
    var serviceSelect = form.querySelector('#checkout-service');
    if (serviceSelect) {
      serviceSelect.addEventListener('change', function () {
        var note = form.querySelector('[data-checkout-service-note]');
        if (!note) return;
        note.textContent = serviceSelect.value === 'delivery'
          ? 'Delivery address, fees and timing are collected on HeyEats.'
          : 'Pickup from 2666 Granville St. Your pickup time is confirmed on HeyEats.';
      });
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var nameInput = form.querySelector('#checkout-name');
      var phoneInput = form.querySelector('#checkout-phone');
      var name = nameInput.value.trim();
      var phone = phoneInput.value.trim();
      if (!name || !phone) {
        showToast('Please add your name and phone number.');
        if (!name) nameInput.focus();
        else phoneInput.focus();
        return;
      }
      checkoutDetails = {
        name: name,
        phone: phone,
        service: form.querySelector('#checkout-service').value,
        time: form.querySelector('#checkout-time').value,
        notes: form.querySelector('#checkout-notes').value.trim()
      };
      service = checkoutDetails.service;
      saveService(service);
      syncServiceButtons();
      checkoutStep = 'review';
      renderCart();
    });
  }

  function renderCheckoutReview() {
    var details = checkoutDetails || {};
    var linesHtml = cart.map(function (line) {
      var optionText = line.option ? ' · ' + esc(line.option) : '';
      return '<div class="review-line"><span>' + line.qty + ' × ' + esc(line.name) + optionText + '</span><strong>' + money(line.price * line.qty) + '</strong></div>';
    }).join('');

    cartBody.innerHTML = '<div class="checkout-head">' +
      '<button class="checkout-back" type="button" data-back-details><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Details</button>' +
      '<h3>Review</h3>' +
      '</div>' +
      '<div class="review-meta">' +
      '<span><strong>' + esc(details.name || '') + '</strong> · ' + esc(details.phone || '') + '</span>' +
      '<span>' + (details.service === 'delivery' ? 'Delivery' : 'Pickup') + (details.time ? ' · ' + esc(details.time) : '') + '</span>' +
      (details.notes ? '<span>Notes: ' + esc(details.notes) + '</span>' : '') +
      '</div>' +
      '<div class="review-list">' + linesHtml + '</div>' +
      '<div class="cart-summary">' +
      '<div class="cart-summary__row cart-summary__row--total"><span>Estimated total</span><strong>' + money(cartTotal()) + '</strong></div>' +
      '<p class="cart-summary__note">No order has been placed yet. Continue to HeyEats to confirm availability, taxes, fees and payment. Your cart is not transferred automatically — copy the summary if you want to paste it into HeyEats.</p>' +
      '</div>';

    cartFoot.innerHTML = '<div class="cart-actions">' +
      '<a class="btn btn--gold btn--block" href="' + officialOrderUrl + '" target="_blank" rel="noopener noreferrer">Continue to HeyEats' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>' +
      '<button class="btn btn--outline btn--block" type="button" data-copy-order>Copy order summary</button>' +
      '<button class="btn btn--outline btn--block" type="button" data-back-cart>Back to cart</button>' +
      '</div>';
  }

  function addToCart(item, option, qty, note) {
    var optionLabel = option ? option.label : '';
    var price = option ? option.price : item.price;
    var key = item.id + '|' + optionLabel;
    var existing = cart.find(function (line) {
      return line.key === key;
    });

    if (existing) {
      existing.qty += qty;
      if (note) existing.note = note;
    } else {
      cart.push({
        key: key,
        id: item.id,
        name: item.name,
        price: price,
        qty: qty,
        option: optionLabel,
        note: note || '',
        image: itemImage(item)
      });
    }

    saveCart();
    renderCart();
    showToast(item.name + ' added to your order');
  }

  function changeQty(key, delta) {
    var line = cart.find(function (entry) {
      return entry.key === key;
    });
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) {
      cart = cart.filter(function (entry) {
        return entry.key !== key;
      });
    }
    saveCart();
    renderCart();
  }

  function removeLine(key) {
    cart = cart.filter(function (entry) {
      return entry.key !== key;
    });
    saveCart();
    renderCart();
  }

  function clearCart() {
    if (!cart.length) return;
    cart = [];
    checkoutStep = 'cart';
    saveCart();
    renderCart();
    showToast('Your cart has been cleared');
  }

  function copyOrderSummary() {
    var details = checkoutDetails || {};
    var lines = cart.map(function (line) {
      return line.qty + ' × ' + line.name + (line.option ? ' (' + line.option + ')' : '') + ' — ' + money(line.price * line.qty);
    });
    var text = 'Curry N Grill — ' + (details.service === 'delivery' ? 'Delivery' : 'Pickup') + '\n' +
      (details.name ? 'Name: ' + details.name + '\n' : '') +
      (details.phone ? 'Phone: ' + details.phone + '\n' : '') +
      (details.time ? 'Time: ' + details.time + '\n' : '') +
      (details.notes ? 'Notes: ' + details.notes + '\n' : '') +
      '\n' + lines.join('\n') + '\n\nEstimated total: ' + money(cartTotal()) + '\n' +
      'Order online: ' + officialOrderUrl;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Order summary copied');
      }).catch(function () {
        showToast('Could not copy — please select the text manually.');
      });
    } else {
      showToast('Copy is not available in this browser.');
    }
  }

  function clearSearch() {
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    renderMenu();
    window.dispatchEvent(new Event('scroll'));
    if (searchInput) searchInput.focus();
  }

  function openCart() {
    lastFocused = document.activeElement;
    checkoutStep = 'cart';
    toast.classList.remove('is-visible');
    renderCart();
    cartDrawer.hidden = false;
    void cartDrawer.offsetWidth;
    cartDrawer.classList.add('is-open');
    cartButton.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
    window.setTimeout(function () {
      var close = cartDrawer.querySelector('.cart-drawer__close');
      if (close) close.focus();
    }, 60);
  }

  function closeCart() {
    cartDrawer.classList.remove('is-open');
    cartButton.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    window.setTimeout(function () {
      cartDrawer.hidden = true;
    }, 450);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function openItemModal(item) {
    activeItem = item;
    activeOption = item.options && item.options.length ? item.options[0] : null;
    activeQty = 1;
    modalLastFocused = document.activeElement;
    renderModal();
    itemModal.hidden = false;
    void itemModal.offsetWidth;
    itemModal.classList.add('is-open');
    document.body.classList.add('is-locked');
    window.setTimeout(function () {
      var close = itemModal.querySelector('.item-modal__close');
      if (close) close.focus();
    }, 60);
  }

  function closeItemModal() {
    itemModal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    window.setTimeout(function () {
      itemModal.hidden = true;
    }, 350);
    if (modalLastFocused && typeof modalLastFocused.focus === 'function') {
      modalLastFocused.focus();
    }
  }

  function renderModal() {
    var item = activeItem;
    if (!item) return;
    var optionsHtml = '';

    if (item.options && item.options.length) {
      optionsHtml = '<div class="option-group"><span class="option-group__label">Choose an option</span><div class="option-list">' +
        item.options.map(function (option, index) {
          return '<label class="option"><input type="radio" name="dish-option" value="' + index + '"' + (index === 0 ? ' checked' : '') + '><span>' + esc(option.label) + '</span><strong>' + money(option.price) + '</strong></label>';
        }).join('') +
        '</div></div>';
    }

    itemModalContent.innerHTML = '<div class="modal-dish">' +
      '<div class="modal-dish__media"><img src="' + itemImage(item) + '" alt="' + esc(item.name) + '" width="600" height="600"></div>' +
      '<div class="modal-dish__body">' +
      '<span class="modal-dish__cat">' + esc(categoryById(item.cat).name) + '</span>' +
      '<h2 id="item-modal-title">' + esc(item.name) + '</h2>' +
      (item.desc ? '<p class="modal-dish__desc">' + esc(item.desc) + '</p>' : '') +
      '<p class="modal-dish__price" data-modal-price>' + money(activeOption ? activeOption.price : item.price) + '</p>' +
      optionsHtml +
      '<div class="option-group"><span class="option-group__label">Special instructions</span><textarea class="field" id="modal-note" rows="2" placeholder="Allergies, spice level or a note for the kitchen" style="width:100%;min-height:64px;padding:.6rem .7rem;border:1px solid var(--line-strong);background:var(--bg);color:var(--ink);font:inherit;font-size:.8rem;resize:vertical"></textarea></div>' +
      '<div class="modal-qty"><span class="modal-qty__label">Quantity</span><div class="qty">' +
      '<button type="button" data-modal-qty="decrease" aria-label="Decrease quantity"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>' +
      '<span data-modal-qty-value>1</span>' +
      '<button type="button" data-modal-qty="increase" aria-label="Increase quantity"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>' +
      '</div></div>' +
      '<div class="modal-dish__actions"><button class="btn btn--gold btn--block" type="button" data-modal-add>Add to order · <span data-modal-total>' + money(activeOption ? activeOption.price : item.price) + '</span></button></div>' +
      '</div>' +
      '</div>';

    itemModalContent.querySelectorAll('input[name="dish-option"]').forEach(function (input) {
      input.addEventListener('change', function () {
        activeOption = item.options[Number(input.value)];
        updateModalPrice();
      });
    });

    itemModalContent.querySelectorAll('[data-modal-qty]').forEach(function (button) {
      button.addEventListener('click', function () {
        activeQty += button.getAttribute('data-modal-qty') === 'increase' ? 1 : -1;
        if (activeQty < 1) activeQty = 1;
        itemModalContent.querySelector('[data-modal-qty-value]').textContent = activeQty;
        updateModalPrice();
      });
    });

    itemModalContent.querySelector('[data-modal-add]').addEventListener('click', function () {
      var note = itemModalContent.querySelector('#modal-note').value.trim();
      addToCart(item, activeOption, activeQty, note);
      closeItemModal();
    });
  }

  function updateModalPrice() {
    if (!activeItem) return;
    var unit = activeOption ? activeOption.price : activeItem.price;
    var priceNode = itemModalContent.querySelector('[data-modal-price]');
    var totalNode = itemModalContent.querySelector('[data-modal-total]');
    if (priceNode) priceNode.textContent = money(unit);
    if (totalNode) totalNode.textContent = money(unit * activeQty);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  function updateServiceNote() {
    if (!serviceNote) return;
    if (service === 'delivery') {
      serviceNote.innerHTML = '<strong>Delivery</strong> · Delivered by our ordering partner. Fees, minimums and delivery area are confirmed on HeyEats.';
    } else {
      serviceNote.innerHTML = '<strong>Pickup</strong> · Ready in 20–30 minutes at 2666 Granville St.';
    }
  }

  function syncServiceButtons() {
    document.querySelectorAll('[data-service]').forEach(function (button) {
      var isActive = button.getAttribute('data-service') === service;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    updateServiceNote();
  }

  function trapFocus(container, event) {
    if (event.key !== 'Tab') return;
    var focusable = container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])');
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function setupCategorySpy() {
    var queued = false;
    var lastActiveId = null;

    function update() {
      var links = Array.prototype.slice.call(document.querySelectorAll('[data-category-link]'));
      var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));

      if (!sections.length) {
        queued = false;
        return;
      }

      var offset = 190;
      var activeId = sections[0].id;
      var bestDistance = Infinity;

      sections.forEach(function (section) {
        var distance = Math.abs(section.getBoundingClientRect().top - offset);
        if (distance < bestDistance) {
          bestDistance = distance;
          activeId = section.id;
        }
      });

      links.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('data-category-link') === activeId);
      });

      if (activeId !== lastActiveId) {
        lastActiveId = activeId;
        var activeLink = links.find(function (link) {
          return link.getAttribute('data-category-link') === activeId;
        });
        if (activeLink) {
          var container = activeLink.parentElement;
          var linkRect = activeLink.getBoundingClientRect();
          var containerRect = container.getBoundingClientRect();
          if (linkRect.left < containerRect.left + 20 || linkRect.right > containerRect.right - 44) {
            var target = linkRect.left - containerRect.left + container.scrollLeft - 24;
            container.scrollTo({
              left: Math.max(0, target),
              behavior: reduceMotion.matches ? 'auto' : 'smooth'
            });
          }
        }
      }

      queued = false;
    }

    function queue() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  }

  function handleDeepLink() {
    var hash = window.location.hash.replace('#', '');
    if (!hash) return;

    var item = itemById(hash);
    if (item) {
      window.setTimeout(function () {
        openItemModal(item);
      }, 250);
      return;
    }

    var section = document.getElementById(hash);
    if (section) {
      window.setTimeout(function () {
        section.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      }, 200);
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      searchQuery = searchInput.value.trim();
      renderMenu();
      window.dispatchEvent(new Event('scroll'));
    });
    searchInput.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') clearSearch();
    });
  }

  renderMenu();
  syncServiceButtons();
  renderCart();
  setupCategorySpy();
  handleDeepLink();

  document.addEventListener('click', function (event) {
    var categoryLink = event.target.closest('[data-category-link]');
    if (categoryLink) {
      document.querySelectorAll('[data-category-link]').forEach(function (link) {
        link.classList.remove('is-active');
      });
      categoryLink.classList.add('is-active');
    }

    var addButton = event.target.closest('[data-add]');
    if (addButton) {
      var item = itemById(addButton.getAttribute('data-add'));
      if (!item) return;
      if (item.options && item.options.length) {
        openItemModal(item);
      } else {
        addToCart(item, null, 1, '');
        addButton.classList.add('is-added');
        addButton.textContent = 'Added';
        window.setTimeout(function () {
          addButton.classList.remove('is-added');
          addButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add';
        }, 1400);
      }
      return;
    }

    var qtyButton = event.target.closest('[data-qty]');
    if (qtyButton) {
      changeQty(qtyButton.getAttribute('data-key'), qtyButton.getAttribute('data-qty') === 'increase' ? 1 : -1);
      return;
    }

    var removeButton = event.target.closest('[data-remove]');
    if (removeButton) {
      removeLine(removeButton.getAttribute('data-remove'));
      return;
    }

    if (event.target.closest('[data-checkout]')) {
      checkoutStep = 'details';
      renderCart();
      return;
    }

    if (event.target.closest('[data-back-cart]')) {
      checkoutStep = 'cart';
      renderCart();
      return;
    }

    if (event.target.closest('[data-back-details]')) {
      checkoutStep = 'details';
      renderCart();
      return;
    }

    if (event.target.closest('[data-browse-menu]')) {
      closeCart();
      var menuTop = document.getElementById('menu');
      if (menuTop) menuTop.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      return;
    }

    if (event.target.closest('[data-clear-cart]')) {
      clearCart();
      return;
    }

    if (event.target.closest('[data-copy-order]')) {
      copyOrderSummary();
      return;
    }

    if (event.target.closest('[data-clear-search]')) {
      clearSearch();
      return;
    }

    if (event.target.closest('[data-open-cart]')) {
      openCart();
      return;
    }

    if (event.target.closest('[data-close-cart]')) {
      closeCart();
      return;
    }

    if (event.target.closest('[data-close-modal]')) {
      closeItemModal();
      return;
    }

    var serviceButton = event.target.closest('[data-service]');
    if (serviceButton) {
      service = serviceButton.getAttribute('data-service');
      saveService(service);
      syncServiceButtons();
      if (checkoutDetails) checkoutDetails.service = service;
      if (!cartDrawer.hidden && checkoutStep === 'cart') renderCart();
      var checkoutService = document.getElementById('checkout-service');
      if (checkoutService) {
        checkoutService.value = service;
        var checkoutNote = document.querySelector('[data-checkout-service-note]');
        if (checkoutNote) {
          checkoutNote.textContent = service === 'delivery'
            ? 'Delivery address, fees and timing are collected on HeyEats.'
            : 'Pickup from 2666 Granville St. Your pickup time is confirmed on HeyEats.';
        }
      }
    }
  });

  cartButton.addEventListener('click', openCart);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (!itemModal.hidden) {
        closeItemModal();
        return;
      }
      if (!cartDrawer.hidden) {
        closeCart();
        return;
      }
    }

    if (!itemModal.hidden) {
      trapFocus(itemModal.querySelector('.item-modal__panel'), event);
    } else if (!cartDrawer.hidden) {
      trapFocus(cartDrawer.querySelector('.cart-drawer__panel'), event);
    }
  });

  window.addEventListener('hashchange', handleDeepLink);

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
