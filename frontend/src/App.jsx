import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import {
  getMedicines,
  loginUser,
  googleLogin,
  registerCustomer,
  requestPasswordReset,
  confirmPasswordReset,
  updateDemoPassword,
  getUserProfile,
  bulkUploadMedicines,
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  checkoutOrder,
  getOrders,
  getOrder,
  cancelOrder,
  getMedicineReviews,
  submitMedicineReview,
  getPharmacyDashboard,
  getMyMedicines,
  addPharmacyMedicine,
  updatePharmacyMedicine,
  deletePharmacyMedicine,
  updatePharmacyOrderStatus,
  logoutUser,
} from './api';
import './App.css';

const CATEGORIES = [
  'Pain Relief', 'Vitamins', 'Cold & Cough', 'Skin Care',
  'Baby Care', 'Tablets', 'Capsules', 'Syrups', 'Injections',
  'IV Fluids', 'Eye & Ear Drops', 'Ointments',
  'Medical Equipment', 'Surgical Supplies',
  'Hospital Essentials', 'Other Healthcare',
];

const CATEGORY_ICONS = {
  'Pain Relief': '💊',
  'Vitamins': '🍊',
  'Cold & Cough': '🤧',
  'Skin Care': '🧴',
  'Baby Care': '🍼',
  'Tablets': '💠',
  'Capsules': '💊',
  'Syrups': '🧪',
  'Injections': '💉',
  'IV Fluids': '🩺',
  'Eye & Ear Drops': '👁️',
  'Ointments': '🩹',
  'Medical Equipment': '🩺',
  'Surgical Supplies': '🏥',
  'Hospital Essentials': '➕',
  'Other Healthcare': '❤️',
};

function App() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [category, setCategory] = useState('All');
  const [manufacturerFilter, setManufacturerFilter] = useState('All');
  const [ratingFilter, setRatingFilter] = useState('All');
  const [sort, setSort] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [heroSlide, setHeroSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [page, setPage] = useState('home');
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [pendingMedicine, setPendingMedicine] = useState(null);
  const [pendingAction, setPendingAction] = useState('');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerUserType, setRegisterUserType] = useState('customer');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmRegisterPassword, setConfirmRegisterPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerMessage, setRegisterMessage] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [authView, setAuthView] = useState('login');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [resetUid, setResetUid] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');

  useEffect(() => {
    const match = window.location.pathname.match(/^\/reset-password\/([^/]+)\/([^/]+)\/?$/);
    if (match) {
      setPage('login');
      setShowRegister(false);
      setAuthView('reset');
      setResetUid(match[1]);
      setResetToken(match[2]);
    }
  }, []);


  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('access_token'))
  );
  const [userRole, setUserRole] = useState('');
  const [currentUsername, setCurrentUsername] = useState('');

  const [cart, setCart] = useState({ items: [] });
  const [cartLoading, setCartLoading] = useState(false);
  const [cartMessage, setCartMessage] = useState('');
  const [cartAnimation, setCartAnimation] = useState(false);
  const [addingMedicineId, setAddingMedicineId] = useState(null);
  const [addedMedicineId, setAddedMedicineId] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [demoPin, setDemoPin] = useState('');
  const [giftRevealed, setGiftRevealed] = useState(false);
  const [address, setAddress] = useState({
    full_name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [doctorName, setDoctorName] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [csvFile, setCsvFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploadResults, setUploadResults] = useState(null);
  const [pharmacyDashboard, setPharmacyDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [myMedicines, setMyMedicines] = useState([]);
  const [myMedicinesLoading, setMyMedicinesLoading] = useState(false);
  const [medicineForm, setMedicineForm] = useState({
    title: '', manufacturer: '', description: '', category: '',
    price: '', stock: '', pack_size: '', composition: '',
    is_prescription: false, imageUrl: '',
  });
  const [editingMedicineId, setEditingMedicineId] = useState(null);
  const [medicineActionMessage, setMedicineActionMessage] = useState('');
  const [medicineActionError, setMedicineActionError] = useState('');

  async function loadPharmacyDashboard() {
    setDashboardLoading(true);
    try {
      const data = await getPharmacyDashboard();
      setPharmacyDashboard(data);
    } catch (err) {
      setPharmacyDashboard(null);
      setUploadError(err.message || 'Unable to load pharmacy dashboard.');
    } finally {
      setDashboardLoading(false);
    }
  }

  async function handlePharmacyOrderStatus(itemId, status) {
    try {
      await updatePharmacyOrderStatus(itemId, status);
      await loadPharmacyDashboard();
      alert("Order status updated successfully");
    } catch (err) {
      alert(err.message || "Unable to update order status");
    }
  }

  async function loadMyMedicines() {
    setMyMedicinesLoading(true);
    setMedicineActionError('');
    try {
      const data = await getMyMedicines();
      setMyMedicines(data.results || data);
    } catch (err) {
      setMedicineActionError(err.message || 'Unable to load your medicines.');
    } finally {
      setMyMedicinesLoading(false);
    }
  }

  async function loadMedicines() {
    try {
      setLoading(true);
      setError('');
      const data = await getMedicines();
      setMedicines(data.results || []);
    } catch (err) {
      setError(err.message || 'Unable to load medicines.');
    } finally {
      setLoading(false);
    }
  }

  async function loadProfile() {
    try {
      const profile = await getUserProfile();
      setUserRole(profile.user_type);
      setCurrentUsername(profile.username);
    } catch {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setIsLoggedIn(false);
      setUserRole('');
      setCurrentUsername('');
    }
  }

  async function loadCart() {
    if (!localStorage.getItem('access_token')) return;
    try {
      setCartLoading(true);
      const data = await getCart();
      setCart(data);
    } catch (err) {
      setCartMessage(err.message);
    } finally {
      setCartLoading(false);
    }
  }

  function viewMedicineReviews(medicine) {
    setSelectedMedicine(medicine);
    setTimeout(() => {
      document.getElementById('medicine-reviews-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 200);
  }

  async function loadMedicineReviews(medicineId) {
    try {
      setReviewLoading(true);
      setReviewError('');
      const data = await getMedicineReviews(medicineId);
      setReviews(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setReviewError(err.message || 'Unable to load reviews.');
      setReviews([]);
    } finally {
      setReviewLoading(false);
    }
  }


  async function viewOrderDetails(orderId) {
    try {
      const data = await getOrder(orderId);
      setSelectedOrder(data);
    } catch (err) {
      setError(err.message || 'Unable to load order details.');
    }
  }

  async function handleCancelOrder(orderId) {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await cancelOrder(orderId);
      setSelectedOrder(null);
      await loadOrders();
      alert('Order cancelled successfully.');
    } catch (err) {
      alert(err.message || 'Unable to cancel this order.');
    }
  }

  async function loadOrders() {
    try {
      setOrdersLoading(true);
      const data = await getOrders();
      setOrders(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.message || 'Unable to load orders.');
    } finally {
      setOrdersLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setInterval(() => setHeroSlide((slide) => (slide + 1) % 3), 5500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let idleTimer;
    let animationFrame;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let moving = false;
    let lastSparkle = 0;

    const follower = document.createElement('span');
    follower.className = 'medease-cursor-follower';
    follower.style.display = 'none';
    document.body.appendChild(follower);

    function animateCursor() {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;
      follower.style.transform =
        `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

      if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        animationFrame = requestAnimationFrame(animateCursor);
      } else {
        moving = false;
      }
    }

    function addSparkle(x, y, type = 'trail') {
      const sparkle = document.createElement('span');
      sparkle.className = `medease-cursor-effect ${type}`;
      sparkle.style.left = `${x}px`;
      sparkle.style.top = `${y}px`;
      document.body.appendChild(sparkle);
      window.setTimeout(() => sparkle.remove(), 1000);
    }

    function handleMove(event) {
      if (event.pointerType !== 'mouse') return;

      targetX = event.clientX;
      targetY = event.clientY;
      follower.style.display = 'block';

      if (!moving) {
        moving = true;
        animationFrame = requestAnimationFrame(animateCursor);
      }

      const now = performance.now();
      if (now - lastSparkle > 110) {
        addSparkle(targetX, targetY, 'trail');
        lastSparkle = now;
      }

      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        addSparkle(targetX, targetY, 'idle');
      }, 220);
    }

    function handleClick(event) {
      if (event.pointerType === 'touch') return;
      addSparkle(event.clientX, event.clientY, 'click');
    }

    function handleLeave() {
      follower.style.display = 'none';
      window.clearTimeout(idleTimer);
    }

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerdown', handleClick);
    document.addEventListener('pointerleave', handleLeave);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.clearTimeout(idleTimer);
      follower.remove();
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleClick);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, manufacturerFilter, ratingFilter, sort, pageSize]);

  useEffect(() => {
    if (selectedMedicine) {
      setReviews([]);
      setReviewComment('');
      setReviewRating(5);
      setReviewMessage('');
      setReviewError('');
      loadMedicineReviews(selectedMedicine.id);
    }
  }, [selectedMedicine]);

  useEffect(() => {
    if (localStorage.getItem('access_token')) {
      loadProfile();
      loadCart();
    }
    loadMedicines();
  }, []);

  useEffect(() => {
    const protectedPages = [
      'cart', 'checkout', 'orders', 'confirmation',
      'pharmacy-dashboard', 'pharmacy-medicines',
    ];

    if (protectedPages.includes(page) && !isLoggedIn) {
      requireLogin(page);
      setPage('home');
      return;
    }

    if (
      ['pharmacy-dashboard', 'pharmacy-medicines'].includes(page) &&
      isLoggedIn &&
      userRole !== 'pharmacy'
    ) {
      setPage('home');
      window.alert('Only pharmacy accounts can access seller pages.');
    }
  }, [page, isLoggedIn, userRole]);

  const searchSuggestions = search.trim()
    ? medicines.filter((medicine) => {
        const query = search.trim().toLowerCase();
        const matchesName = (medicine.title || '').toLowerCase().includes(query);
        const matchesManufacturer = (medicine.manufacturer || '').toLowerCase().includes(query);
        const matchesCategory = category === 'All' || medicine.category === category;
        return (matchesName || matchesManufacturer) && matchesCategory;
      }).slice(0, 8)
    : [];

  const filteredMedicines = medicines.filter((medicine) => {
    const query = search.toLowerCase();
    const matchesSearch =
      (medicine.title || '').toLowerCase().includes(query) ||
      (medicine.manufacturer || '').toLowerCase().includes(query);

    const matchesCategory =
      category === 'All' || medicine.category === category;

    const matchesManufacturer =
      manufacturerFilter === 'All' ||
      medicine.manufacturer === manufacturerFilter;

    const matchesRating =
      ratingFilter === 'All' ||
      Number(medicine.rating || 0) >= Number(ratingFilter);

    return matchesSearch && matchesCategory &&
      matchesManufacturer && matchesRating;
  });

  const sortedMedicines = [...filteredMedicines].sort((a, b) => {
    if (sort === 'name') return (a.title || '').localeCompare(b.title || '');
    if (sort === 'price_low') return Number(a.price) - Number(b.price);
    if (sort === 'price_high') return Number(b.price) - Number(a.price);
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sortedMedicines.length / pageSize));
  const paginatedMedicines = sortedMedicines.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const seasonalDiscountPercent = 10;
  const getDiscountedPrice = (price) => {
    const originalCents = Math.round(Number(price || 0) * 100);
    return Math.floor((originalCents * 90 + 50) / 100) / 100;
  };

  const cartItems = cart.items || [];
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.medicine?.price || 0) * item.quantity,
    0
  );
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + getDiscountedPrice(item.medicine?.price) * item.quantity,
    0
  );
  const cartSavings = cartSubtotal - cartTotal;

  function requireLogin(action, medicine = null) {
    setPendingAction(action);
    setPendingMedicine(medicine);
    setShowLoginPrompt(true);
  }

  function openLoginPage() {
    setShowLoginPrompt(false);
    setPage('login');
    setLoginError('');
  }

  async function handleAddToCart(medicine, event) {
    if (!isLoggedIn) {
      requireLogin('add', medicine);
      return;
    }

    const sourceImage = event?.currentTarget?.closest('.medicine-card')?.querySelector('.medicine-image img');
    const imageRect = sourceImage?.getBoundingClientRect();
    const cartBadge = document.querySelector('.cart-count');
    const cartRect = cartBadge?.getBoundingClientRect();

    setAddingMedicineId(medicine.id);

    try {
      setCartMessage('');
      const data = await addToCart(medicine.id, 1);
      setCart(data);
      setCartMessage(`${medicine.title} added to your cart!`);
      setCartAnimation(true);
      setAddedMedicineId(medicine.id);

      if (sourceImage && imageRect && cartRect) {
        const flyingImage = sourceImage.cloneNode(true);
        flyingImage.className = 'flying-cart-image';
        flyingImage.style.cssText = `
          position: fixed;
          z-index: 99999;
          pointer-events: none;
          left: ${imageRect.left}px;
          top: ${imageRect.top}px;
          width: ${imageRect.width}px;
          height: ${imageRect.height}px;
          object-fit: cover;
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0,0,0,.25);
        `;
        document.body.appendChild(flyingImage);

        const deltaX = cartRect.left + cartRect.width / 2 - (imageRect.left + imageRect.width / 2);
        const deltaY = cartRect.top + cartRect.height / 2 - (imageRect.top + imageRect.height / 2);

        const flight = flyingImage.animate(
          [
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: `translate(${deltaX}px, ${deltaY}px) scale(0.15)`, opacity: 0.25 }
          ],
          { duration: 750, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'forwards' }
        );
        flight.onfinish = () => flyingImage.remove();
      }

      setTimeout(() => setCartAnimation(false), 700);
      setTimeout(() => setAddedMedicineId(null), 1500);
      setTimeout(() => setCartMessage(''), 3000);
    } catch (err) {
      setCartMessage(err.message || 'Unable to add item.');
    } finally {
      setAddingMedicineId(null);
    }
  }

  async function handleSubmitReview(event) {
    event.preventDefault();

    if (!selectedMedicine || !reviewComment.trim()) {
      setReviewError('Please enter your review.');
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError('');
      setReviewMessage('');

      await submitMedicineReview(selectedMedicine.id, {
        rating: Number(reviewRating),
        comment: reviewComment.trim(),
      });

      setReviewComment('');
      setReviewRating(5);
      setReviewMessage('Thank you! Your review was submitted successfully.');

      await loadMedicineReviews(selectedMedicine.id);
      await loadMedicines();
    } catch (err) {
      setReviewError(err.message || 'Unable to submit your review.');
    } finally {
      setReviewSubmitting(false);
    }
  }


  async function handleForgotPassword(event) {
    event.preventDefault();
    setForgotError('');
    setForgotMessage('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      setForgotError('Please enter a valid registered email address.');
      return;
    }
    try {
      setForgotLoading(true);
      const result = await requestPasswordReset(forgotEmail.trim());
      setForgotMessage(result.message || 'If an account exists, a reset link has been generated.');
    } catch (err) {
      setForgotError(err.message || 'Unable to request password reset.');
    } finally {
      setForgotLoading(false);
    }
  }

  async function handlePasswordReset(event) {
    event.preventDefault();
    setResetError('');

    if (!username.trim()) {
      setResetError('Please enter your username on the login screen first.');
      return;
    }

    if (newPassword.length < 8) {
      setResetError('Password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    try {
      setResetLoading(true);
      const result = await updateDemoPassword(username.trim(), newPassword);
      setPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setAuthView('login');
      setRegisterMessage(result.message || 'Password updated successfully. Please log in.');
    } catch (err) {
      setResetError(err.message || 'Unable to update password.');
    } finally {
      setResetLoading(false);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setLoginError('');
    const errors = {};
    if (!username.trim()) errors.username = 'Username is required.';
    if (!password) errors.password = 'Password is required.';
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setLoginLoading(true);

    try {
      const data = await loginUser(username, password);
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);

      const profile = await getUserProfile();
      setUserRole(profile.user_type);
      setCurrentUsername(profile.username);
      setIsLoggedIn(true);

      // Login is already successful. A medicines API failure
      // must not clear the user's authentication tokens.
      try {
        const medicineData = await getMedicines();
        setMedicines(medicineData.results || []);
      } catch (medicineError) {
        console.error('Could not refresh medicines after login:', medicineError);
      }

      await loadCart();

      const action = pendingAction;
      const medicine = pendingMedicine;

      setPendingAction('');
      setPendingMedicine(null);

      if (action === 'medicines') {
        setPage('home');
        setTimeout(() => document.getElementById('medicines')?.scrollIntoView({ behavior: 'smooth' }), 100);
      } else if (action === 'details' && medicine) {
        setPage('home');
        setSelectedMedicine(medicine);
      } else if (action === 'add' && medicine) {
        setPage('home');
      } else if (action === 'pharmacy-dashboard' || action === 'pharmacy-medicines') {
        if (profile.user_type === 'pharmacy') {
          setPage(action);
        } else {
          setPage('home');
          window.alert('Only pharmacy accounts can access seller pages.');
        }
      } else if (action === 'previous-page') {
        setPage('home');
        setCurrentPage((p) => Math.max(p - 1, 1));
      } else if (action === 'next-page') {
        setPage('home');
        setCurrentPage((p) => Math.min(p + 1, totalPages));
      } else if (action && action !== 'login') {
        setPage(action);
        if (action === 'cart') await loadCart();
        if (action === 'orders') await loadOrders();
      } else {
        setPage('home');
      }

      if (action === 'add' && medicine) {
        try {
          const updatedCart = await addToCart(medicine.id, 1);
          setCart(updatedCart);
          setCartMessage(`${medicine.title} added to your cart!`);
        } catch (err) {
          setCartMessage(err.message);
        }
      }

      setUsername('');
      setPassword('');
    } catch (err) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setIsLoggedIn(false);
      setLoginError(err.message || 'Login failed. Check your details.');
    } finally {
      setLoginLoading(false);
    }
  }


  async function handleGoogleLogin(credentialResponse) {
    setLoginError('');
    setLoginLoading(true);

    try {
      if (!credentialResponse.credential) {
        throw new Error('Google authentication failed. Please try again.');
      }

      const data = await googleLogin(credentialResponse.credential);
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);

      const profile = await getUserProfile();
      setUserRole(profile.user_type);
      setCurrentUsername(profile.username);
      setIsLoggedIn(true);

      const medicineData = await getMedicines();
      setMedicines(medicineData.results || []);
      await loadCart();

      const action = pendingAction;
      const medicine = pendingMedicine;
      setPendingAction('');
      setPendingMedicine(null);

      if (action === 'medicines') {
        setPage('home');
        setTimeout(() => document.getElementById('medicines')?.scrollIntoView({ behavior: 'smooth' }), 100);
      } else if (action === 'details' && medicine) {
        setPage('home');
        setSelectedMedicine(medicine);
      } else if (action === 'add' && medicine) {
        setPage('home');
      } else if (action === 'pharmacy-dashboard' || action === 'pharmacy-medicines') {
        if (profile.user_type === 'pharmacy') {
          setPage(action);
        } else {
          setPage('home');
          window.alert('Only pharmacy accounts can access seller pages.');
        }
      } else if (action === 'previous-page') {
        setPage('home');
        setCurrentPage((p) => Math.max(p - 1, 1));
      } else if (action === 'next-page') {
        setPage('home');
        setCurrentPage((p) => Math.min(p + 1, totalPages));
      } else if (action && action !== 'login') {
        setPage(action);
        if (action === 'cart') await loadCart();
        if (action === 'orders') await loadOrders();
      } else {
        setPage('home');
      }

      if (action === 'add' && medicine) {
        try {
          const updatedCart = await addToCart(medicine.id, 1);
          setCart(updatedCart);
          setCartMessage(`${medicine.title} added to your cart!`);
        } catch (err) {
          setCartMessage(err.message);
        }
      }
    } catch (err) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setIsLoggedIn(false);
      setLoginError(err.message || 'Google login failed. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setRegisterError('');
    setRegisterMessage('');

    const errors = {};
    if (!registerUsername.trim()) errors.registerUsername = 'Username is required.';
    if (!registerEmail.trim()) errors.registerEmail = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerEmail.trim())) errors.registerEmail = 'Enter a valid email address.';
    if (registerPassword.length < 6) errors.registerPassword = 'Password must contain at least 6 characters.';
    if (!confirmRegisterPassword) errors.confirmRegisterPassword = 'Please confirm your password.';
    else if (registerPassword !== confirmRegisterPassword) errors.confirmRegisterPassword = 'Passwords do not match.';
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    try {
      setRegisterLoading(true);
      const result = await registerCustomer(
        registerUsername.trim(),
        registerEmail.trim(),
        registerPassword,
        registerUserType
      );

      setRegisterMessage(result.message || 'Customer account created successfully. Please login.');
      setUsername(registerUsername.trim());
      setPassword('');
      setRegisterUsername('');
      setRegisterEmail('');
      setRegisterPassword('');
      setConfirmRegisterPassword('');
      setFieldErrors({});
      setShowRegister(false);
    } catch (err) {
      setRegisterError(err.message || 'Unable to create account.');
    } finally {
      setRegisterLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await logoutUser();
    } catch (error) {
      console.warn('Server logout could not be completed:', error.message);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setIsLoggedIn(false);
      setUserRole('');
      setCurrentUsername('');
      setCart({ items: [] });
      setSelectedMedicine(null);
      setPendingMedicine(null);
      setPendingAction('');
      setPage('home');
      setMedicines([]);
    }
  }

  function scrollToMedicines() {
    const target = document.getElementById('medicines');
    if (!target) return;

    const header = document.querySelector('.header');
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;

    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  function goHome() {
    setPage('home');
    setSelectedMedicine(null);
    setShowLoginPrompt(false);
    setSearch('');
    setCategory('All');
    setSort('');
  }

  function openProtectedPage(target) {
    if (!isLoggedIn) {
      requireLogin(target);
      return;
    }

    if (
      ['pharmacy-dashboard', 'pharmacy-medicines'].includes(target) &&
      userRole !== 'pharmacy'
    ) {
      window.alert('Only pharmacy accounts can access seller pages.');
      return;
    }

    setPage(target);
    if (target === 'cart') loadCart();
    if (target === 'orders') loadOrders();
  }

  async function changeQuantity(item, quantity) {
    if (quantity < 1) return;
    try {
      const data = await updateCartItem(item.id, quantity);
      setCart(data);
    } catch (err) {
      setCartMessage(err.message);
    }
  }

  async function deleteCartItem(item) {
    try {
      const data = await removeCartItem(item.id);
      setCart(data);
      setCartMessage('Item removed from cart.');
    } catch (err) {
      setCartMessage(err.message);
    }
  }

  function updateAddress(event) {
    const { name, value } = event.target;
    setAddress((previous) => ({ ...previous, [name]: value }));
  }

  function validateCheckoutAddress() {
    const errors = {};
    if (!address.full_name.trim()) errors.full_name = 'Full name is required.';
    if (!/^[0-9]{10}$/.test(address.phone.trim())) errors.phone = 'Enter a valid 10-digit phone number.';
    if (!address.street.trim()) errors.street = 'Street address is required.';
    if (!address.city.trim()) errors.city = 'City is required.';
    if (!address.state.trim()) errors.state = 'State is required.';
    if (!/^[0-9]{6}$/.test(address.pincode.trim())) errors.pincode = 'Enter a valid 6-digit PIN code.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function placeOrder(event, simulateFailure = false) {
    if (event) event.preventDefault();

    setPaymentError('');
    if (!validateCheckoutAddress()) {
      setCheckoutStep(1);
      return;
    }
    setPaymentLoading(true);

    try {
      const result = await checkoutOrder({
        payment_method: paymentMethod,
        payment_success: !simulateFailure,
        doctor_name: doctorName,
        address,
      });

      setPlacedOrder(result.order);
      setCart({ items: [] });
      setPage('confirmation');
      await loadMedicines();
    } catch (err) {
      setPaymentError(
        simulateFailure
          ? 'Dummy payment failed. You can retry the payment.'
          : err.message || 'Unable to place order. Please try again.'
      );
    } finally {
      setPaymentLoading(false);
    }
  }

  async function handleBulkUpload(event) {
    event.preventDefault();

    if (!csvFile) {
      setUploadError('Please select a CSV file.');
      return;
    }

    setUploadLoading(true);
    setUploadMessage('');
    setUploadError('');
    setUploadResults(null);

    try {
      const result = await bulkUploadMedicines(csvFile);
      setUploadResults(result);

      if (result.created_count > 0) {
        setUploadMessage(`${result.created_count} medicines uploaded successfully.`);
        await loadMedicines();
      } else {
        setUploadMessage('No medicines were uploaded.');
      }

      setCsvFile(null);
    } catch (err) {
      setUploadError(err.message || 'Unable to upload CSV file.');
    } finally {
      setUploadLoading(false);
    }
  }

  function medicineImage(medicine) {
    if (medicine.image) {
      return medicine.image.startsWith('http')
        ? medicine.image
        : `${import.meta.env.VITE_API_BASE_URL}${medicine.image}`;
    }
    return medicine.imageUrl || '';
  }

  return (
    <>
      {page !== 'login' && (
      <header className="header">
        <button className="logo" onClick={goHome}>
          <span className="logo-symbol">✚</span><span className="logo-med">Med</span><span className="logo-ease">Ease</span>
        </button>

        <nav>
          <button onClick={goHome}>Home</button>
          <button onClick={() => {
            goHome();
            setTimeout(() => document.getElementById('medicines')?.scrollIntoView({ behavior: 'smooth' }), 50);
          }}>Medicines</button>
          {userRole === 'pharmacy' && (
            <>
              <button onClick={() => {
                openProtectedPage('pharmacy-dashboard');
                if (isLoggedIn) loadPharmacyDashboard();
              }}>Pharmacy Dashboard</button>
              <button onClick={() => {
                openProtectedPage('pharmacy-medicines');
                if (isLoggedIn) loadMyMedicines();
              }}>Manage Medicines</button>
            </>
          )}
          <button onClick={() => openProtectedPage('orders')}>My Orders</button>
          <button onClick={() => openProtectedPage('cart')}>
            Cart <span className={`cart-count ${cartAnimation ? "cart-bounce" : ""}`}>{cartCount}</span>
          </button>

          {isLoggedIn ? (
            <>
              <span className="welcome-user">Hi, {currentUsername}</span>
              <button className="nav-login" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <button className="nav-login" onClick={() => requireLogin("login")}>Login</button>
          )}
        </nav>
      </header>
      )}

      {page === 'home' && (
        <>
          <section className={`hero hero-slide-${heroSlide}`}>
            <div className="hero-content">
              <p className="hero-tag">{['WELCOME TO MEDEASE', 'YOUR WELLNESS, OUR PRIORITY', 'HEALTHCARE AT YOUR DOORSTEP'][heroSlide]}</p>
              <h1>{heroSlide === 0 ? <>Better Health,<br />Brighter Tomorrow.</> : heroSlide === 1 ? <>Your Wellness,<br />Our Priority.</> : <>Care Delivered<br />To Your Doorstep.</>}</h1>
              <p>{[
                'Your health deserves the best care. Discover quality medicines and healthcare essentials delivered to your doorstep.',
                'Find everyday healthcare essentials and trusted products in one convenient place.',
                'Shop healthcare essentials easily and get your order delivered with care.'
              ][heroSlide]}</p>
              <button className="hero-button" onClick={() => {
                document.getElementById('medicines')?.scrollIntoView({ behavior: 'smooth' });
              }}>Shop Medicines →</button>
              <div className="hero-trust"><span>✓ Trusted Healthcare</span><span>✓ Easy Shopping</span><span>✓ Secure Orders</span></div>
              <div className="hero-dots" aria-label="Carousel navigation">{[0,1,2].map((n) => <button key={n} aria-label={`Show slide ${n+1}`} className={heroSlide === n ? 'active' : ''} onClick={() => setHeroSlide(n)} />)}</div>
            </div>
            <div className="hero-photo-wrap">
              <img
                className="hero-photo"
                src={[
                  "/images/doctor-team.png",
                  "/images/family-care.png",
                  "/images/baby-care.png"
                ][heroSlide]}
                alt={["Our medical team", "Family healthcare", "Baby care"][heroSlide]}
              />
              <div className="hero-photo-badge">✚ Trusted Healthcare</div>
            </div>
            <button className="hero-arrow hero-prev" aria-label="Previous slide" onClick={() => setHeroSlide((heroSlide + 2) % 3)}>‹</button>
            <button className="hero-arrow hero-next" aria-label="Next slide" onClick={() => setHeroSlide((heroSlide + 1) % 3)}>›</button>
          </section>
          <main className="container">

            {userRole === 'pharmacy' && (
              <section className="bulk-upload-section">
                <div className="bulk-upload-heading">
                  <div className="bulk-upload-icon">📦</div>
                  <div>
                    <p className="bulk-upload-eyebrow">PHARMACY INVENTORY</p>
                    <h2>Bulk Medicine Upload</h2>
                    <p>Upload multiple medicine records at once using a CSV file.</p>
                  </div>
                </div>

                <form onSubmit={handleBulkUpload}>
                  <label
                    className={`bulk-dropzone ${csvFile ? 'has-file' : ''}`}
                    htmlFor="bulk-medicine-csv"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      const file = event.dataTransfer.files?.[0];
                      if (file && file.name.toLowerCase().endsWith('.csv')) {
                        setCsvFile(file);
                        setUploadError('');
                        setUploadMessage('');
                        setUploadResults(null);
                      } else if (file) {
                        setUploadError('Please select a valid CSV file.');
                      }
                    }}
                  >
                    <input
                      id="bulk-medicine-csv"
                      type="file"
                      accept=".csv,text/csv"
                      onChange={(event) => {
                        const file = event.target.files?.[0] || null;
                        setCsvFile(file);
                        setUploadError('');
                        setUploadMessage('');
                        setUploadResults(null);
                      }}
                    />
                    <span className="bulk-upload-cloud">☁</span>
                    <strong>{csvFile ? 'CSV file selected' : 'Drag & drop your CSV file here'}</strong>
                    <span className="bulk-upload-hint">or click below to browse files</span>
                    <span className="bulk-choose-file">Choose CSV File</span>
                    {csvFile && (
                      <span className="bulk-selected-file">
                        📄 {csvFile.name} · {(csvFile.size / 1024).toFixed(1)} KB
                      </span>
                    )}
                    <small>Supported format: .CSV</small>
                  </label>

                  <button className="bulk-submit-button" type="submit" disabled={uploadLoading || !csvFile}>
                    {uploadLoading ? '⏳ Uploading Medicines...' : '↑ Upload Medicines'}
                  </button>
                </form>

                {uploadMessage && <p className="message">{uploadMessage}</p>}
                {uploadError && <p className="error-message">{uploadError}</p>}

                {uploadResults?.errors?.length > 0 && (
                  <div className="bulk-upload-errors">
                    <h3>Rows with errors</h3>
                    {uploadResults.errors.map((item, index) => (
                      <p className="error-message" key={index}>
                        Row {item.row}: {item.error}
                      </p>
                    ))}
                  </div>
                )}
              </section>
            )}

            <section className="benefit-strip">
              <div><span>🚚</span><strong>Convenient Delivery</strong><small>Healthcare at your door</small></div>
              <div><span>🛡️</span><strong>Trusted Products</strong><small>Quality you can rely on</small></div>
              <div><span>💚</span><strong>Care Made Simple</strong><small>Your health comes first</small></div>
            </section>

            <section className="category-section">
              <div className="section-heading">
                <div>
                  <p className="section-tag">EXPLORE OUR STORE</p>
                  <h2>Shop by Category</h2>
                </div>
              </div>
              <div className="category-grid">
                {CATEGORIES.filter((item) =>
                  medicines.some((medicine) => medicine.category === item)
                ).map((item, index) => {
                  const count = medicines.filter(
                    (medicine) => medicine.category === item
                  ).length;

                  return (
                    <button
                      type="button"
                      className={`category-tile ${category === item ? 'active' : ''}`}
                      key={item}
                      style={{ '--category-index': index }}
                      aria-pressed={category === item}
                      onClick={() => {
                        setCategory(item);
                        scrollToMedicines();
                      }}
                    >
                      <span className="category-icon">{CATEGORY_ICONS[item] || '✚'}</span>
                      <span className="category-name">{item}</span>
                      <span className="category-count">
                        {count} {count === 1 ? 'Product' : 'Products'}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  className={`category-tile all-products-tile ${category === 'All' ? 'active' : ''}`}
                  aria-pressed={category === 'All'}
                  onClick={() => {
                    setCategory('All');
                    scrollToMedicines();
                  }}
                >
                  <span className="category-icon">＋</span>
                  <span className="category-name">All Products</span>
                  <span className="category-count">
                    {medicines.length} {medicines.length === 1 ? 'Product' : 'Products'}
                  </span>
                </button>
              </div>
            </section>

            <div className="section-heading product-heading" id="medicines">
              <div>
                <p className="section-tag">OUR COLLECTION</p>
                <h2>Featured Medicines</h2>
              </div>
              <p>Browse medicines and healthcare essentials.</p>
            </div>

            <div className="filters">
              <div className="medicine-search-wrap">
                <input
                  type="text"
                  placeholder="Search medicines..."
                  value={search}
                  autoComplete="off"
                  onFocus={() => setShowSearchSuggestions(true)}
                  onBlur={() => setShowSearchSuggestions(false)}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setShowSearchSuggestions(true);
                  }}
                />
                {showSearchSuggestions && search.trim() && (
                  <div className="medicine-search-suggestions">
                    {searchSuggestions.length > 0 ? (
                      searchSuggestions.map((medicine) => (
                        <button
                          type="button"
                          className="medicine-suggestion-item"
                          key={medicine.id}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            setSearch(medicine.title || '');
                            setShowSearchSuggestions(false);
                            if (medicine.is_prescription && !isLoggedIn) {
                              requireLogin('details', medicine);
                            } else {
                              setSelectedMedicine(medicine);
                            }
                          }}
                        >
                          <span className="suggestion-pill-icon">✚</span>
                          <span className="suggestion-medicine-info">
                            <strong>{medicine.title}</strong>
                            <small>{medicine.manufacturer || medicine.category || 'Medicine'}</small>
                          </span>
                          <span className="suggestion-arrow">→</span>
                        </button>
                      ))
                    ) : (
                      <div className="medicine-suggestion-empty">No matching medicines found.</div>
                    )}
                  </div>
                )}
              </div>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="All">All Categories</option>
                {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
              </select>
              <select
                value={manufacturerFilter}
                onChange={(e) => setManufacturerFilter(e.target.value)}
              >
                <option value="All">All Manufacturers</option>
                {[...new Set(medicines.map((medicine) => medicine.manufacturer).filter(Boolean))]
                  .sort((a, b) => a.localeCompare(b))
                  .map((manufacturer) => (
                    <option key={manufacturer} value={manufacturer}>{manufacturer}</option>
                  ))}
              </select>
              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
              >
                <option value="All">All Ratings</option>
                <option value="4">4★ & above</option>
                <option value="3">3★ & above</option>
                <option value="2">2★ & above</option>
              </select>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="">Sort By</option>
                <option value="name">Name</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
              </select>
            </div>

            {cartMessage && <p className="message cart-message">{cartMessage}</p>}
            {loading && <p className="message">Loading medicines...</p>}
            {error && <p className="error-message">{error}</p>}

            {!loading && !error && (
              <div className="medicine-carousel-viewport">
                <div className={`medicine-carousel-track ${paginatedMedicines.length < 2 ? 'is-static' : ''}`}>
                  {[0, 1].map((copyIndex) => (
                    <div
                      className={`medicine-carousel-group ${copyIndex === 1 ? 'is-duplicate' : ''}`}
                      aria-hidden={copyIndex === 1}
                      key={`carousel-group-${copyIndex}`}
                    >
                      {paginatedMedicines.map((medicine) => (
                  <article className="medicine-card" key={`${copyIndex}-${medicine.id}`}>
                    <div className="medicine-image">
                      {medicineImage(medicine) ? (
                        <img src={medicineImage(medicine)} alt={medicine.title} />
                      ) : <span>✚</span>}
                    </div>
                    <span className="category-label">{medicine.category}</span>
                    <h3>{medicine.title}</h3>
                    <p className="medicine-description">{medicine.description}</p>
                    <p className="pack-size">Pack Size: {medicine.pack_size}</p>
                    <div className="winter-sale-badge">❄ WINTER SALE · {seasonalDiscountPercent}% OFF</div>
                    <div className="card-price sale-price">
                      <span className="original-price">₹{Number(medicine.price).toFixed(2)}</span>
                      <strong>₹{getDiscountedPrice(medicine.price).toFixed(2)}</strong>
                    </div>
                    <p className="medicine-card-rating">
                      ⭐ {Number(medicine.rating || 0).toFixed(1)} / 5
                      ({medicine.total_reviews || 0} reviews)
                    </p>
                    <button
                      type="button"
                      className="view-reviews-link"
                      onClick={() => viewMedicineReviews(medicine)}
                    >
                      View Reviews →
                    </button>
                    <div className="card-actions">
                      <button className="details-button" onClick={() => {
                        if (medicine.is_prescription && !isLoggedIn) {
                          requireLogin("details", medicine);
                          return;
                        }
                        setSelectedMedicine(medicine);
                      }}>
                        Details
                      </button>
                      <button
                        className={`add-cart-button ${addingMedicineId === medicine.id ? 'is-adding' : ''} ${addedMedicineId === medicine.id ? 'added-success' : ''}`}
                        onClick={(event) => handleAddToCart(medicine, event)}
                        disabled={Number(medicine.stock) <= 0 || addingMedicineId === medicine.id}
                      >
                        {Number(medicine.stock) <= 0
                          ? 'Out of Stock'
                          : addingMedicineId === medicine.id
                            ? '⏳ Adding...'
                            : addedMedicineId === medicine.id
                              ? '✓ Added'
                              : '＋ Add to Cart'}
                      </button>
                    </div>
                  </article>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loading && !error && sortedMedicines.length > 0 && (
              <div className="pagination-bar">
                <label>Products per page <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
                  {[5, 12, 24, 36, 50].map((size) => <option key={size} value={size}>{size}</option>)}
                </select></label>
                <div className="pagination-controls">
                  <button disabled={currentPage === 1} onClick={() => {
                    if (!isLoggedIn) {
                      requireLogin('previous-page');
                      return;
                    }
                    setCurrentPage((p) => Math.max(p - 1, 1));
                  }}>Previous</button>
                  <span>Page {currentPage} of {totalPages}</span>
                  <button disabled={currentPage >= totalPages} onClick={() => {
                    if (!isLoggedIn) {
                      requireLogin('next-page');
                      return;
                    }
                    setCurrentPage((p) => p + 1);
                  }}>Next</button>
                </div>
              </div>
            )}

            {!loading && !error && sortedMedicines.length === 0 && (
              <p className="message">No medicines found.</p>
            )}
          </main>
        </>
      )}

      {page === 'login' && (
        <main className="login-page">
          <div className="medease-login-header">
            <button type="button" className="medease-login-brand" onClick={goHome}>
              <span className="medease-brand-symbol">✚</span>
              <span><strong>MedEase</strong><small>Better Health, Brighter Tomorrow</small></span>
            </button>
            <button type="button" className="medease-home-link" onClick={goHome}>⌂ <span>Back to Home</span></button>
          </div>
          <div className="login-layout">
            <div className="login-visual">
              <img src="/images/login-banner.png" alt="MedEase healthcare" />
              <div className="login-visual-caption">
                <span className="login-caption-tag">YOUR HEALTH, OUR PRIORITY</span>
                <h1>Better Health,<br /><em>Brighter Tomorrow.</em></h1>
                <p>Your trusted online pharmacy for a healthier, happier life.</p>
                <div className="login-caption-points">
                  <span>✓ Quality Medicines</span>
                  <span>✓ Care You Can Trust</span>
                </div>
              </div>
            </div>
            <form
            className="login-card"
            onSubmit={authView === 'forgot' ? handleForgotPassword : authView === 'reset' ? handlePasswordReset : showRegister ? handleRegister : handleLogin}
          >
            {authView === 'forgot' ? (
              <>
              <div className="login-form-brand"><span>✚</span> MEDEASE HEALTHCARE</div>
              <div className="login-icon">✉</div>
              <h2>Forgot Password?</h2>
              <p>Enter your registered email to receive a password reset link.</p>
              <label>Registered Email</label>
              <input type="email" placeholder="Enter your registered email" value={forgotEmail}
                onChange={(e) => { setForgotEmail(e.target.value); setForgotError(''); setForgotMessage(''); }} required />
              {forgotError && <p className="error-message">{forgotError}</p>}
              {forgotMessage && <p className="success-message">{forgotMessage}</p>}
              <button type="submit" disabled={forgotLoading}>{forgotLoading ? 'Sending...' : 'Send Reset Link'}</button>
              <button type="button" className="back-button" onClick={() => { setAuthView('login'); setForgotError(''); setForgotMessage(''); }}>Back to Login</button>
              </>
            ) : authView === 'reset' ? (
              <>
              <div className="login-form-brand"><span>✚</span> MEDEASE HEALTHCARE</div>
              <div className="login-icon">✚</div>
              <h2>Create New Password</h2>
              <p>Enter your new password and confirm it below.</p>
              <label>New Password</label>
              <div className="password-input-wrap">
                <input type={showNewPassword ? 'text' : 'password'} placeholder="Enter new password"
                  value={newPassword} onChange={(e) => { setNewPassword(e.target.value); setResetError(''); }} minLength={8} required />
                <button type="button" className="password-visibility-toggle" onClick={() => setShowNewPassword(v => !v)}>{showNewPassword ? '🙈' : '👁'}</button>
              </div>
              <label>Confirm Password</label>
              <div className="password-input-wrap">
                <input type={showConfirmNewPassword ? 'text' : 'password'} placeholder="Confirm new password"
                  value={confirmNewPassword} onChange={(e) => { setConfirmNewPassword(e.target.value); setResetError(''); }} minLength={8} required />
                <button type="button" className="password-visibility-toggle" onClick={() => setShowConfirmNewPassword(v => !v)}>{showConfirmNewPassword ? '🙈' : '👁'}</button>
              </div>
              {confirmNewPassword && newPassword !== confirmNewPassword && <p className="error-message">Passwords do not match.</p>}
              {resetError && <p className="error-message">{resetError}</p>}
              <button type="submit" disabled={resetLoading}>{resetLoading ? 'Updating Password...' : 'Reset Password'}</button>
              <button type="button" className="back-button" onClick={() => { setAuthView('login'); setResetError(''); }}>Back to Login</button>
              </>
            ) : (
              <>
            <div className="login-form-brand"><span>✚</span> MEDEASE HEALTHCARE</div>
            <div className="login-icon">✚</div>
            <h2>{showRegister ? 'Create Account' : 'Welcome Back!'}</h2>
            <p>
              {showRegister
                ? 'Register as a customer to shop and submit medicine reviews.'
                : 'Login to access your cart and orders.'}
            </p>

            {showRegister && (
              <>
                <label>Account Type</label>
                <select
                  value={registerUserType}
                  onChange={(e) => setRegisterUserType(e.target.value)}
                  required
                >
                  <option value="customer">Customer - Buy Medicines</option>
                  <option value="pharmacy">Seller / Pharmacy - Sell Medicines</option>
                </select>

                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={registerEmail}
                  className={fieldErrors.registerEmail ? 'input-error' : ''}
                  onChange={(e) => { setRegisterEmail(e.target.value); setFieldErrors((old) => ({ ...old, registerEmail: '' })); }}
                  required
                />
                {fieldErrors.registerEmail && <small className="field-error-text">{fieldErrors.registerEmail}</small>}
              </>
            )}

            <label>Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              value={showRegister ? registerUsername : username}
              className={fieldErrors[showRegister ? 'registerUsername' : 'username'] ? 'input-error' : ''}
              onChange={(e) => {
                if (showRegister) { setRegisterUsername(e.target.value); setFieldErrors((old) => ({ ...old, registerUsername: '' })); }
                else { setUsername(e.target.value); setFieldErrors((old) => ({ ...old, username: '' })); }
              }}
              required
            />
            {fieldErrors[showRegister ? 'registerUsername' : 'username'] && <small className="field-error-text">{fieldErrors[showRegister ? 'registerUsername' : 'username']}</small>}

            <label>Password</label>
            <div className="password-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={showRegister ? 'Create a password (minimum 6 characters)' : 'Enter your password'}
                value={showRegister ? registerPassword : password}
                className={fieldErrors[showRegister ? 'registerPassword' : 'password'] ? 'input-error' : ''}
                onChange={(e) => {
                  if (showRegister) { setRegisterPassword(e.target.value); setFieldErrors((old) => ({ ...old, registerPassword: '', confirmRegisterPassword: '' })); }
                  else { setPassword(e.target.value); setFieldErrors((old) => ({ ...old, password: '' })); }
                }}
                minLength={showRegister ? 6 : undefined}
                required
              />
              <button type="button" className="password-visibility-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
            {fieldErrors[showRegister ? 'registerPassword' : 'password'] && <small className="field-error-text">{fieldErrors[showRegister ? 'registerPassword' : 'password']}</small>}
            {!showRegister && (
              <button type="button" className="forgot-password-link" onClick={() => {
                if (!username.trim()) {
                  setLoginError('Please enter your username first.');
                  return;
                }
                setAuthView('reset');
                setNewPassword('');
                setConfirmNewPassword('');
                setResetError('');
                setLoginError('');
              }}>Forgot Password?</button>
            )}
            {showRegister && <>
              <label>Confirm Password</label>
              <div className="password-input-wrap">
                <input type={showConfirmPassword ? 'text' : 'password'} placeholder="Re-enter your password" value={confirmRegisterPassword}
                  className={fieldErrors.confirmRegisterPassword ? 'input-error' : ''}
                  onChange={(e) => { setConfirmRegisterPassword(e.target.value); setFieldErrors((old) => ({ ...old, confirmRegisterPassword: '' })); }} required />
                <button type="button" className="password-visibility-toggle"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}>
                  {showConfirmPassword ? '🙈' : '👁'}
                </button>
              </div>
              {fieldErrors.confirmRegisterPassword && <small className="field-error-text">{fieldErrors.confirmRegisterPassword}</small>}
            </>}

            {loginError && !showRegister && (
              <p className="error-message">{loginError}</p>
            )}
            {registerError && showRegister && (
              <p className="error-message">{registerError}</p>
            )}
            {registerMessage && !showRegister && (
              <p className="success-message">{registerMessage}</p>
            )}

            <button type="submit" disabled={showRegister ? registerLoading : loginLoading}>
              {showRegister
                ? (registerLoading ? 'Creating Account...' : 'Create Account')
                : (loginLoading ? 'Logging in...' : 'Login')}
            </button>


            {!showRegister && (
              <div className="google-login-section">
                <div className="login-divider"><span>OR</span></div>
                <div className="google-login-button">
                  <GoogleLogin
                    onSuccess={handleGoogleLogin}
                    onError={() => setLoginError('Google login failed. Please try again.')}
                    text="continue_with"
                    shape="rectangular"
                    theme="outline"
                    width="280"
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              className="back-button"
              onClick={() => {
                setShowRegister((current) => !current);
                setLoginError('');
                setRegisterError('');
                setRegisterMessage('');
                setFieldErrors({});
                setConfirmRegisterPassword('');
              }}
            >
              {showRegister ? 'Back to Login' : 'Create Customer Account'}
            </button>

            <button type="button" className="back-button" onClick={goHome}>
              Back to Home
            </button>

              </>
            )}
            </form>
          </div>
          <div className="medease-login-footer">
            <div><span>♧</span><strong>Secure & Trusted</strong><small>Your safety matters</small></div>
            <div><span>🚚</span><strong>Fast Delivery</strong><small>Healthcare at your door</small></div>
            <div><span>♡</span><strong>Quality Medicines</strong><small>Care in every order</small></div>
            <div><span>☏</span><strong>Support</strong><small>Here when you need us</small></div>
          </div>
        </main>
      )}

      {page === 'cart' && (
        <main className="container page-panel">
          <div className="page-title-row">
            <div><p className="section-tag">YOUR SELECTION</p><h2>Shopping Cart</h2></div>
            <button className="details-button" onClick={goHome}>← Continue Shopping</button>
          </div>

          {cartLoading && <p className="message">Loading your cart...</p>}
          {cartMessage && <p className="error-message">{cartMessage}</p>}

          {!cartLoading && cartItems.length === 0 && (
            <div className="empty-state">
              <div>🛒</div><h3>Your cart is empty</h3>
              <p>Explore our medicines and add products to your cart.</p>
              <button className="primary-button" onClick={goHome}>Shop Now</button>
            </div>
          )}

          {cartItems.length > 0 && (
            <>
              <div className="cart-list">
                {cartItems.map((item) => {
                  const medicine = item.medicine || {};
                  return (
                    <article className="cart-item" key={item.id}>
                      <div className="cart-item-image">
                        {medicineImage(medicine)
                          ? <img src={medicineImage(medicine)} alt={medicine.title} />
                          : '✚'}
                      </div>
                      <div className="cart-item-info">
                        <h3>{medicine.title}</h3>
                        <p>{medicine.pack_size}</p>
                        <div className="cart-item-pricing">
                          <span className="original-price">₹{Number(medicine.price || 0).toFixed(2)}</span>
                          <strong>₹{getDiscountedPrice(medicine.price).toFixed(2)}</strong>
                          <small>10% Winter Sale</small>
                        </div>
                      </div>
                      <div className="quantity-control">
                        <button onClick={() => changeQuantity(item, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => changeQuantity(item, item.quantity + 1)}>＋</button>
                      </div>
                      <strong className="cart-line-total">
                        ₹{(getDiscountedPrice(medicine.price) * item.quantity).toFixed(2)}
                      </strong>
                      <button className="remove-button" onClick={() => deleteCartItem(item)}>Remove</button>
                    </article>
                  );
                })}
              </div>

              <div className="cart-summary">
                <h3>Order Summary</h3>
                <div><span>Subtotal</span><strong>₹{cartSubtotal.toFixed(2)}</strong></div>
                <div className="winter-savings-row"><span>❄ Winter Sale ({seasonalDiscountPercent}% OFF)</span><strong>−₹{cartSavings.toFixed(2)}</strong></div>
                <div><span>Delivery</span><strong>Free</strong></div>
                <div className="summary-total"><span>Total</span><strong>₹{cartTotal.toFixed(2)}</strong></div>
                <button className="primary-button" onClick={() => {
                  setPaymentError('');
                  openProtectedPage('checkout');
                }}>Proceed to Checkout →</button>
              </div>
            </>
          )}
        </main>
      )}

      {page === 'checkout' && (
        <main className="container page-panel">
          <p className="section-tag">ALMOST THERE</p>
          <h2>Checkout</h2>

          <div className="checkout-stepper">
            {['Address', 'Payment', 'Verify PIN'].map((label, index) => (
              <div className={`checkout-step ${checkoutStep >= index + 1 ? 'active' : ''}`} key={label}>
                <span>{checkoutStep > index + 1 ? '✓' : index + 1}</span>
                <small>{label}</small>
              </div>
            ))}
          </div>

          <div className="checkout-layout">
            <section className="checkout-card">
              {checkoutStep === 1 && (
                <>
                  <h3>📍 Delivery Address</h3>
                  <div className="checkout-fields">
                    <label>Full Name<input name="full_name" className={fieldErrors.full_name ? 'input-error' : ''} value={address.full_name} onChange={(e) => { updateAddress(e); setFieldErrors((old) => ({ ...old, full_name: '' })); }} required />{fieldErrors.full_name && <small className="field-error-text">{fieldErrors.full_name}</small>}</label>
                    <label>Phone Number<input name="phone" className={fieldErrors.phone ? 'input-error' : ''} value={address.phone} onChange={(e) => { updateAddress(e); setFieldErrors((old) => ({ ...old, phone: '' })); }} inputMode="numeric" maxLength="10" required />{fieldErrors.phone && <small className="field-error-text">{fieldErrors.phone}</small>}</label>
                    <label className="field-full">Street Address<input name="street" className={fieldErrors.street ? 'input-error' : ''} value={address.street} onChange={(e) => { updateAddress(e); setFieldErrors((old) => ({ ...old, street: '' })); }} required />{fieldErrors.street && <small className="field-error-text">{fieldErrors.street}</small>}</label>
                    <label>City<input name="city" className={fieldErrors.city ? 'input-error' : ''} value={address.city} onChange={(e) => { updateAddress(e); setFieldErrors((old) => ({ ...old, city: '' })); }} required />{fieldErrors.city && <small className="field-error-text">{fieldErrors.city}</small>}</label>
                    <label>State<input name="state" className={fieldErrors.state ? 'input-error' : ''} value={address.state} onChange={(e) => { updateAddress(e); setFieldErrors((old) => ({ ...old, state: '' })); }} required />{fieldErrors.state && <small className="field-error-text">{fieldErrors.state}</small>}</label>
                    <label>PIN Code<input name="pincode" className={fieldErrors.pincode ? 'input-error' : ''} value={address.pincode} onChange={(e) => { updateAddress(e); setFieldErrors((old) => ({ ...old, pincode: '' })); }} inputMode="numeric" maxLength="6" required />{fieldErrors.pincode && <small className="field-error-text">{fieldErrors.pincode}</small>}</label>
                  </div>
                  <button type="button" className="primary-button place-order-button" onClick={() => {
                    if (validateCheckoutAddress()) {
                      setPaymentError('');
                      setCheckoutStep(2);
                    }
                  }}>Continue to Payment →</button>
                </>
              )}

              {checkoutStep === 2 && (
                <>
                  <h3>💳 Select Payment Method</h3>
                  <div className="payment-options">
                    {[
                      ['COD', 'Cash on Delivery', 'Pay when your order arrives'],
                      ['UPI', 'UPI / PhonePe', 'Demo payment only'],
                      ['CARD', 'Visa / Mastercard', 'Card payment demo only'],
                      ['NETBANKING', 'Net Banking', 'Demo net banking only'],
                    ].map(([value, title, description]) => (
                      <label className={`payment-option ${paymentMethod === value ? 'selected' : ''}`} key={value}>
                        <input type="radio" name="payment" value={value} checked={paymentMethod === value}
                          onChange={(e) => { setPaymentMethod(e.target.value); setPaymentError(''); }} />
                        <span className="payment-option-content">
                          <span className="payment-option-text"><strong>{title}</strong><small>{description}</small></span>
                          <span className="payment-brand-row">
                            {value === 'UPI' && <span className="payment-brand phonepe-logo">पे PhonePe</span>}
                            {value === 'CARD' && <><span className="payment-brand visa-logo">VISA</span><span className="payment-brand mastercard-logo"><i></i><i></i><b>mastercard</b></span></>}
                            {value === 'COD' && <span className="payment-brand">💵 COD</span>}
                            {value === 'NETBANKING' && <span className="payment-brand">🏦 BANK</span>}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <p className="demo-note">Demo checkout only. No real payment or bank/card details are collected.</p>
                  {paymentError && <p className="error-message">{paymentError}</p>}
                  <div className="checkout-step-actions">
                    <button type="button" className="back-button" onClick={() => setCheckoutStep(1)}>← Back</button>
                    <button type="button" className="primary-button" onClick={() => { setDemoPin(''); setPaymentError(''); setCheckoutStep(3); }}>Continue →</button>
                  </div>
                </>
              )}

              {checkoutStep === 3 && (
                <form onSubmit={(event) => {
                  event.preventDefault();
                  if (demoPin !== '123456') {
                    setPaymentError('Incorrect demo PIN. Please enter 123456.');
                    return;
                  }
                  setPaymentError('');
                  placeOrder(null, false);
                }}>
                  <h3>🔐 Demo PIN Verification</h3>
                  <p className="pin-instruction">Enter the code shown below to confirm this demo checkout.</p>
                  <div className="demo-pin-display" aria-label="Demo verification code">1 2 3 4 5 6</div>
                  <label className="demo-pin-label">Enter the same 6-digit code
                    <input className="demo-pin-input" value={demoPin} onChange={(event) => { setDemoPin(event.target.value.replace(/\D/g, '').slice(0, 6)); setPaymentError(''); }} inputMode="numeric" maxLength={6} placeholder="Enter 123456" autoComplete="off" />
                  </label>
                  {paymentError && <p className="error-message">{paymentError}</p>}
                  <p className="demo-note">This is a demo verification code, not your bank PIN. No real payment is processed.</p>
                  <div className="checkout-step-actions">
                    <button type="button" className="back-button" onClick={() => { setCheckoutStep(2); setPaymentError(''); }}>← Back</button>
                    <button className="primary-button" type="submit" disabled={paymentLoading || demoPin.length !== 6}>
                      {paymentLoading ? 'Processing...' : 'Verify & Place Order'}
                    </button>
                  </div>
                </form>
              )}
            </section>

            <aside className="checkout-summary">
              <h3>Your Order</h3>
              {cartItems.map((item) => (
                <div className="checkout-summary-item" key={item.id}>
                  <span>{item.medicine?.title} × {item.quantity}</span>
                  <strong>₹{(getDiscountedPrice(item.medicine?.price) * item.quantity).toFixed(2)}</strong>
                </div>
              ))}
              <div className="checkout-discount-breakdown">
                <div><span>Subtotal</span><strong>₹{cartSubtotal.toFixed(2)}</strong></div>
                <div className="winter-savings-row"><span>❄ Winter Sale ({seasonalDiscountPercent}% OFF)</span><strong>−₹{cartSavings.toFixed(2)}</strong></div>
              </div>
              <div className="summary-total"><span>Total</span><strong>₹{cartTotal.toFixed(2)}</strong></div>
              <p className="checkout-payment-summary">Payment: <strong>{paymentMethod}</strong></p>
            </aside>
          </div>
        </main>
      )}

      {page === 'confirmation' && placedOrder && (
        <main className="container page-panel">
          <div className="confirmation-card celebration-card">
            <div className="celebration-sparkles" aria-hidden="true">✨ 🎉 ✨ 🎊 ✨</div>
            <div className="success-icon">✓</div>
            <p className="section-tag">ORDER CONFIRMED</p>
            <h2>Congratulations!</h2>
            <p>Your MedEase order has been placed successfully.</p>
            <div className="confirmation-details">
              <div><span>Order Number</span><strong>{placedOrder.order_number}</strong></div>
              <div><span>Order Total</span><strong>₹{placedOrder.total_amount}</strong></div>
              <div><span>Payment</span><strong>{placedOrder.payment_method}</strong></div>
              <div><span>Status</span><strong>{placedOrder.status}</strong></div>
            </div>

            <div className={`scratch-gift ${giftRevealed ? 'revealed' : ''}`}>
              {!giftRevealed ? (
                <button type="button" className="scratch-cover" onClick={() => setGiftRevealed(true)}>
                  <span className="gift-icon">🎁</span>
                  <strong>You've got a surprise gift!</strong>
                  <small>Tap to scratch and reveal your gift</small>
                  <span className="scratch-hint">✨ SCRATCH TO REVEAL ✨</span>
                </button>
              ) : (
                <div className="gift-reveal">
                  <span className="gift-burst">✨ 🎊 ✨</span>
                  <span className="doll-reward" role="img" aria-label="Surprise doll gift">🪆</span>
                  <h3>Your surprise doll is revealed!</h3>
                  <p>Thank you for choosing MedEase 💚</p>
                </div>
              )}
            </div>

            <button className="primary-button" onClick={() => openProtectedPage('orders')}>View My Orders</button>
            <button className="back-button" onClick={goHome}>Continue Shopping</button>
          </div>
        </main>
      )}

      {page === 'pharmacy-dashboard' && userRole === 'pharmacy' && (
        <main className="container page-panel pharmacy-dashboard">
          <div className="page-title-row">
            <div><p className="section-tag">PHARMACY MANAGEMENT</p><h2>Pharmacy Dashboard</h2></div>
            <button className="details-button" onClick={loadPharmacyDashboard}>Refresh</button>
          </div>

          {dashboardLoading && <p className="message">Loading dashboard...</p>}
          {!dashboardLoading && pharmacyDashboard && (
            <>
              <div className="dashboard-stats">
                <article><span>Total Medicines</span><strong>{pharmacyDashboard.total_medicines}</strong></article>
                <article><span>Total Orders</span><strong>{pharmacyDashboard.total_orders}</strong></article>
                <article><span>Delivered Sales</span><strong>₹{pharmacyDashboard.total_sales}</strong></article>
                <article><span>Pending Items</span><strong>{pharmacyDashboard.pending_items}</strong></article>
              </div>

              <section className="dashboard-section">
                <h3>Last 7 Days</h3>
                <div className="dashboard-days">
                  {pharmacyDashboard.last_seven_days.map((day) => {
                    const maxSales = Math.max(
                      ...pharmacyDashboard.last_seven_days.map((entry) => Number(entry.sales) || 0),
                      1
                    );
                    const barHeight = Number(day.sales) > 0
                      ? Math.max((Number(day.sales) / maxSales) * 100, 8)
                      : 0;

                    return (
                      <article key={day.date}>
                        <div className="dashboard-bar-track">
                          <div
                            className="dashboard-bar"
                            style={{ height: `${barHeight}%` }}
                            title={`Sales: ₹${day.sales}`}
                          />
                        </div>
                        <strong>{new Date(day.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</strong>
                        <span>₹{day.sales}</span>
                        <small>{day.orders} orders</small>
                      </article>
                    );
                  })}
                </div>
              </section>

              <div className="dashboard-columns">
                <section className="dashboard-section">
                  <h3>Order Status</h3>
                  {Object.entries(pharmacyDashboard.items_by_status).map(([status, count]) => (
                    <p className="dashboard-status-row" key={status}>
                      <span>{status}</span><strong>{count}</strong>
                    </p>
                  ))}
                </section>
                <section className="dashboard-section">
                  <h3>Top Medicines</h3>
                  {pharmacyDashboard.top_medicines.map((item) => (
                    <p className="dashboard-status-row" key={item.medicine_title}>
                      <span>{item.medicine_title}</span><strong>{item.quantity} sold</strong>
                    </p>
                  ))}
                  {pharmacyDashboard.top_medicines.length === 0 && <p>No sales data yet.</p>}
                </section>
              </div>

              <section className="dashboard-section">
                <h3>Order Fulfillment</h3>
                {pharmacyDashboard.still_to_ship.length === 0 ? <p>No pending orders.</p> :
                  pharmacyDashboard.still_to_ship.map((item) => (
                    <div className="dashboard-status-row" key={item.id}>
                      <span>{item.medicine_title} × {item.quantity}</span>
                      <select
                        value={item.status}
                        onChange={(event) => handlePharmacyOrderStatus(item.id, event.target.value)}
                        aria-label={`Update ${item.medicine_title} order status`}
                      >
                        <option value="placed">Placed</option>
                        {item.status === 'placed' && <option value="shipped">Shipped</option>}
                        {item.status === 'placed' && <option value="cancelled">Cancelled</option>}
                        {item.status === 'shipped' && <option value="delivered">Delivered</option>}
                      </select>
                    </div>
                  ))
                }
              </section>
            </>
          )}
          {!dashboardLoading && !pharmacyDashboard && (
            <p className="error-message">Dashboard data unavailable. Use Refresh to try again.</p>
          )}
        </main>
      )}

      {page === 'pharmacy-medicines' && userRole === 'pharmacy' && (
        <main className="container page-panel">
          <div className="page-title-row">
            <div>
              <p className="section-tag">PHARMACY INVENTORY</p>
              <h2>Manage Medicines</h2>
            </div>
            <button className="details-button" onClick={loadMyMedicines}>Refresh</button>
          </div>
          {medicineActionMessage && <p className="success-message">{medicineActionMessage}</p>}
          {medicineActionError && <p className="error-message">{medicineActionError}</p>}
          <form className="medicine-form" onSubmit={async (event) => {
            event.preventDefault();
            setMedicineActionError('');
            setMedicineActionMessage('');
            const errors = {};
            if (!medicineForm.title.trim()) errors.title = 'Medicine name is required.';
            if (!medicineForm.manufacturer.trim()) errors.manufacturer = 'Manufacturer is required.';
            if (!medicineForm.category.trim()) errors.category = 'Category is required.';
            if (medicineForm.price === '' || !Number.isFinite(Number(medicineForm.price)) || Number(medicineForm.price) <= 0) errors.price = 'Enter a price greater than zero.';
            if (medicineForm.stock === '' || !Number.isInteger(Number(medicineForm.stock)) || Number(medicineForm.stock) < 0) errors.stock = 'Enter a whole number for stock (0 or more).';
            setFieldErrors(errors);
            if (Object.keys(errors).length) return;
            try {
              const payload = {
                ...medicineForm,
                price: Number(medicineForm.price),
                stock: Number(medicineForm.stock),
              };
              if (editingMedicineId) {
                await updatePharmacyMedicine(editingMedicineId, payload);
                setMedicineActionMessage('Medicine updated successfully.');
              } else {
                await addPharmacyMedicine(payload);
                setMedicineActionMessage('Your product has been added successfully!');
              }
              setMedicineForm({
                title: '', manufacturer: '', description: '', category: '',
                price: '', stock: '', pack_size: '', composition: '',
                is_prescription: false, imageUrl: '',
              });
              setEditingMedicineId(null);
              await loadMyMedicines();
              await loadMedicines();
            } catch (err) {
              setMedicineActionError(err.message || 'Unable to save medicine.');
            }
          }}>
            <h3>{editingMedicineId ? 'Edit Medicine' : 'Add New Medicine'}</h3>
            <div className="medicine-form-grid">
              {[
                ['title', 'Medicine Name'], ['manufacturer', 'Manufacturer'],
                ['category', 'Category'], ['pack_size', 'Pack Size'],
                ['composition', 'Composition'], ['price', 'Price'],
                ['stock', 'Stock'], ['imageUrl', 'Image URL'],
              ].map(([field, label]) => (
                <label key={field}>{label}
                  <input
                    type={field === 'price' || field === 'stock' ? 'number' : 'text'}
                    min={field === 'price' || field === 'stock' ? '0' : undefined}
                    step={field === 'price' ? '0.01' : undefined}
                    value={medicineForm[field]}
                    className={fieldErrors[field] ? 'input-error' : ''}
                    onChange={(event) => { setMedicineForm({ ...medicineForm, [field]: event.target.value }); setFieldErrors((old) => ({ ...old, [field]: '' })); }}
                    required={['title', 'manufacturer', 'category', 'price', 'stock'].includes(field)}
                  />
                  {fieldErrors[field] && <small className="field-error-text">{fieldErrors[field]}</small>}
                </label>
              ))}
              <label className="medicine-form-wide">Description
                <textarea value={medicineForm.description}
                  onChange={(event) => setMedicineForm({ ...medicineForm, description: event.target.value })} />
              </label>
              <label className="medicine-form-wide">Prescription required
                <input type="checkbox" checked={medicineForm.is_prescription}
                  onChange={(event) => setMedicineForm({ ...medicineForm, is_prescription: event.target.checked })} />
              </label>
            </div>
            <div className="form-actions">
              <button className="primary-button" type="submit">{editingMedicineId ? 'Save Changes' : 'Add Medicine'}</button>
              {editingMedicineId && <button type="button" className="details-button" onClick={() => {
                setEditingMedicineId(null);
                setMedicineForm({
                  title: '', manufacturer: '', description: '', category: '',
                  price: '', stock: '', pack_size: '', composition: '',
                  is_prescription: false, imageUrl: '',
                });
              }}>Cancel Edit</button>}
            </div>
          </form>
          <section className="dashboard-section">
            <h3>Your Medicines</h3>
            {myMedicinesLoading ? <p>Loading medicines...</p> :
              myMedicines.length === 0 ? <p>No medicines added yet.</p> :
              myMedicines.map((medicine) => (
                <article className="pharmacy-medicine-row" key={medicine.id}>
                  <div>
                    <strong>{medicine.title}</strong>
                    <p>{medicine.manufacturer} · ₹{medicine.price} · Stock: {medicine.stock}</p>
                  </div>
                  <div className="form-actions">
                    <button className="details-button" onClick={() => {
                      setMedicineForm({
                        title: medicine.title || '',
                        manufacturer: medicine.manufacturer || '',
                        description: medicine.description || '',
                        category: medicine.category || '',
                        price: medicine.price ?? '',
                        stock: medicine.stock ?? '',
                        pack_size: medicine.pack_size || '',
                        composition: medicine.composition || '',
                        is_prescription: Boolean(medicine.is_prescription),
                        imageUrl: medicine.imageUrl || '',
                      });
                      setEditingMedicineId(medicine.id);
                      setMedicineActionMessage('');
                      setMedicineActionError('');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}>Edit</button>
                    <button className="details-button" onClick={async () => {
                      if (!window.confirm(`Delete ${medicine.title}?`)) return;
                      try {
                        await deletePharmacyMedicine(medicine.id);
                        setMedicineActionMessage('Deleted successfully!');
                        await loadMyMedicines();
                        await loadMedicines();
                      } catch (err) {
                        setMedicineActionError(err.message || 'Unable to delete medicine.');
                      }
                    }}>Delete</button>
                  </div>
                </article>
              ))
            }
          </section>
        </main>
      )}

      {page === 'orders' && (
        <main className="container page-panel">
          <div className="page-title-row">
            <div><p className="section-tag">YOUR PURCHASES</p><h2>My Orders</h2></div>
            <button className="details-button" onClick={goHome}>Continue Shopping</button>
          </div>

          {ordersLoading && <p className="message">Loading orders...</p>}
          {!ordersLoading && orders.length === 0 && (
            <div className="empty-state">
              <div>📦</div><h3>No orders yet</h3>
              <p>Your placed orders will appear here.</p>
              <button className="primary-button" onClick={goHome}>Explore Medicines</button>
            </div>
          )}

          {!ordersLoading && orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-header">
                <div><small>ORDER NUMBER</small><strong>{order.order_number}</strong></div>
                <span className={`order-status ${order.status}`}>{order.status}</span>
              </div>
              <p className="order-date">{new Date(order.created_at).toLocaleString()}</p>
              <div className="order-products">
                {(order.items || []).map((item) => (
                  <div key={item.id}>
                    <span>{item.medicine_title} × {item.quantity}</span>
                    <strong>₹{item.price}</strong>
                  </div>
                ))}
              </div>
              <div className="order-bottom">
                <span>Payment: {order.payment_method} · {order.is_paid ? 'Paid (Demo)' : 'Pay on Delivery'}</span>
                <strong>Total: ₹{order.total_amount}</strong>
              </div>
              <div className="order-actions">
                <button className="details-button" onClick={() => viewOrderDetails(order.id)}>View Details</button>
                {order.status === 'placed' && (
                  <button className="back-button" onClick={() => handleCancelOrder(order.id)}>Cancel Order</button>
                )}
              </div>
            </article>
          ))}
        </main>
      )}

      {selectedOrder && (
        <div className="modal-overlay order-details-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="details-modal order-detail-modal premium-order-modal" onClick={(event) => event.stopPropagation()}>
            <button className="close-button" aria-label="Close order details" onClick={() => setSelectedOrder(null)}>×</button>

            <div className="order-detail-heading">
              <div>
                <p className="section-tag">MEDEASE · ORDER INFORMATION</p>
                <h2>Order Details</h2>
                <p className="order-detail-number">{selectedOrder.order_number}</p>
                <small>{selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleString() : ''}</small>
              </div>
              <span className={`order-status-pill status-${selectedOrder.status}`}>
                {selectedOrder.status}
              </span>
            </div>

            <section className="order-tracking-card">
              <h3>📦 Order Tracking</h3>
              {selectedOrder.status === 'cancelled' ? (
                <div className="order-cancelled-notice">✕ This order has been cancelled.</div>
              ) : (
                <div className="order-tracking-steps">
                  {[
                    ['placed', '✓', 'Order Placed'],
                    ['shipped', '🚚', 'Shipped'],
                    ['delivered', '🏠', 'Delivered'],
                  ].map(([step, symbol, label], index) => {
                    const stages = ['placed', 'shipped', 'delivered'];
                    const current = stages.indexOf(selectedOrder.status);
                    const complete = current >= index;
                    return (
                      <div className={`order-tracking-step ${complete ? 'complete' : ''}`} key={step}>
                        <span className="tracking-step-icon">{symbol}</span>
                        <small>{label}</small>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="order-address-card">
              <h3>📍 Delivery Address</h3>
              <strong>{selectedOrder.address?.full_name || 'Customer'}</strong>
              {selectedOrder.address?.phone && <p>☎ {selectedOrder.address.phone}</p>}
              <p>
                {[
                  selectedOrder.address?.street,
                  selectedOrder.address?.city,
                  selectedOrder.address?.state,
                  selectedOrder.address?.pincode,
                ].filter(Boolean).join(', ') || 'Address information unavailable'}
              </p>
            </section>

            <section className="order-items-section">
              <div className="order-section-title">
                <h3>🛍️ Ordered Items</h3>
                <span>{(selectedOrder.items || []).length} items</span>
              </div>
              <div className="order-detail-items">
                {(selectedOrder.items || []).map((item) => {
                  const imageUrl = item.image_url
                    ? (item.image_url.startsWith('http')
                      ? item.image_url
                      : `${import.meta.env.VITE_API_BASE_URL}${item.image_url}`)
                    : '';
                  return (
                    <article className="order-detail-item" key={item.id}>
                      <div className="order-item-image">
                        {imageUrl
                          ? <img src={imageUrl} alt={item.medicine_title} />
                          : <span>💊</span>}
                      </div>
                      <div className="order-item-info">
                        <strong>{item.medicine_title}</strong>
                        {item.manufacturer && <small>{item.manufacturer}</small>}
                        {item.pack_size && <small>{item.pack_size}</small>}
                        <span>Qty: {item.quantity} · {item.status}</span>
                      </div>
                      <strong className="order-item-price">
                        ₹{(Number(item.price || 0) * Number(item.quantity || 0)).toFixed(2)}
                      </strong>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="order-payment-card">
              <h3>💳 Payment Summary</h3>
              <div><span>Payment Method</span><strong>{selectedOrder.payment_method}</strong></div>
              <div>
                <span>Payment Status</span>
                <strong className={selectedOrder.is_paid ? 'payment-paid' : ''}>
                  {selectedOrder.is_paid ? 'Paid (Demo)' : 'Pay on Delivery'}
                </strong>
              </div>
              <div className="order-grand-total">
                <span>Total Amount</span>
                <strong>₹{Number(selectedOrder.total_amount || 0).toFixed(2)}</strong>
              </div>
            </section>

            {selectedOrder.status === 'placed' && (
              <button
                className="cancel-order-detail-button"
                onClick={() => handleCancelOrder(selectedOrder.id)}
              >
                Cancel Order
              </button>
            )}
            <button className="order-detail-close-button" onClick={() => setSelectedOrder(null)}>
              Close Details
            </button>
          </div>
        </div>
      )}

      {showLoginPrompt && (
        <div className="modal-overlay login-required-overlay">
          <div className="login-prompt login-required-card">
            <button
              type="button"
              className="close-button"
              aria-label="Close login prompt"
              onClick={() => setShowLoginPrompt(false)}
            >×</button>
            <div className="login-required-icon">✚</div>
            <span className="login-required-tag">WELCOME TO MEDEASE</span>
            <h2>Login Required</h2>
            <p>Please login to view medicine details or continue with this feature.</p>
            <button className="primary-button login-required-submit" onClick={openLoginPage}>
              Login Now <span>→</span>
            </button>
            <button className="back-button login-required-cancel" onClick={() => setShowLoginPrompt(false)}>
              Continue Browsing
            </button>
            <div className="login-required-trust">✦ Secure access · Trusted healthcare</div>
          </div>
        </div>
      )}

      {selectedMedicine && (
        <div className="modal-overlay" onClick={() => setSelectedMedicine(null)}>
          <div className="details-modal" onClick={(event) => event.stopPropagation()}>
            <div className="medicine-modal-header">
              <button className="medicine-back-button" onClick={() => setSelectedMedicine(null)}>
                ← Back to Medicines
              </button>
              <button className="close-button" onClick={() => setSelectedMedicine(null)}>×</button>
            </div>
            <h2>{selectedMedicine.title}</h2>
            {medicineImage(selectedMedicine) && (
              <img className="detail-image" src={medicineImage(selectedMedicine)} alt={selectedMedicine.title} />
            )}
            <p>{selectedMedicine.description}</p>
            <p><strong>Category:</strong> {selectedMedicine.category}</p>
            <p><strong>Price:</strong> ₹{selectedMedicine.price}</p>
            <p><strong>Pack Size:</strong> {selectedMedicine.pack_size}</p>
            <p><strong>Composition:</strong> {selectedMedicine.composition}</p>

            <section className="medicine-reviews" id="medicine-reviews-section">
              <h3>Customer Ratings & Reviews</h3>
              <p className="review-summary">
                ⭐ {Number(selectedMedicine.rating || 0).toFixed(1)} / 5
                {' '}({selectedMedicine.total_reviews || 0} reviews)
              </p>

              {isLoggedIn && userRole === 'customer' ? (
                <form className="review-form" onSubmit={handleSubmitReview}>
                  <label htmlFor="review-rating">Your Rating</label>
                  <select
                    id="review-rating"
                    value={reviewRating}
                    onChange={(event) => setReviewRating(Number(event.target.value))}
                  >
                    <option value={5}>★★★★★ - Excellent</option>
                    <option value={4}>★★★★ - Very Good</option>
                    <option value={3}>★★★ - Good</option>
                    <option value={2}>★★ - Fair</option>
                    <option value={1}>★ - Poor</option>
                  </select>

                  <label htmlFor="review-comment">Write your review</label>
                  <textarea
                    id="review-comment"
                    value={reviewComment}
                    onChange={(event) => setReviewComment(event.target.value)}
                    placeholder="Share your experience with this medicine..."
                    rows={3}
                    required
                  />

                  {reviewError && <p className="error-message">{reviewError}</p>}
                  {reviewMessage && <p className="message">{reviewMessage}</p>}

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={reviewSubmitting || !reviewComment.trim()}
                  >
                    {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <p className="review-login-message">
                  {isLoggedIn
                    ? 'Only customer accounts can submit reviews.'
                    : 'Please log in as a customer to write a review.'}
                  {!isLoggedIn && (
                    <button type="button" onClick={() => requireLogin("login")}>
                      Login to Review
                    </button>
                  )}
                </p>
              )}

              <div className="review-list">
                {reviewLoading ? (
                  <p>Loading reviews...</p>
                ) : reviews.length === 0 ? (
                  <p>No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map((review) => (
                    <article className="review-card" key={review.id}>
                      <div className="review-card-heading">
                        <strong>{review.customer_name || 'Customer'}</strong>
                        <span>{'★'.repeat(Number(review.rating))}{'☆'.repeat(5 - Number(review.rating))}</span>
                      </div>
                      <p>{review.comment}</p>
                      <small>
                        {review.created_at
                          ? new Date(review.created_at).toLocaleDateString()
                          : ''}
                      </small>
                    </article>
                  ))
                )}
              </div>
            </section>

            <button
              className="primary-button"
              disabled={selectedMedicine.stock < 1}
              onClick={() => {
                handleAddToCart(selectedMedicine);
                setSelectedMedicine(null);
              }}
            >Add to Cart</button>
          </div>
        </div>
      )}

      <footer className="footer">
        <h3>✚ MedEase</h3>
        <p>Your trusted online pharmacy</p>
        <p>© 2026 MedEase. All rights reserved.</p>
      </footer>
    </>
  );
}

export default App;
