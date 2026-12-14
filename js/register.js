// ===========================
//  register.js — OTP Registration Flow
//  Connects to: POST /webhook/register-donor
// ===========================

const REGISTER_URL = 'http://localhost:5678/webhook/register-donor';

let pendingFormData = null;
let otpTimer = null;
let timerSeconds = 600; // 10 minutes

// ─── Step Navigation ───
function showStep(step) {
  document.querySelectorAll('.reg-step').forEach(el => {
    el.style.display = 'none';
    el.style.opacity = '0';
  });

  const target = document.getElementById(`step-${step}`);
  if (target) {
    target.style.display = 'block';
    setTimeout(() => { target.style.opacity = '1'; }, 10);
  }

  // Update step indicator
  document.querySelectorAll('.step-item').forEach((el, i) => {
    el.classList.remove('active', 'done');
    if (i + 1 < step) el.classList.add('done');
    if (i + 1 === step) el.classList.add('active');
  });

  document.querySelectorAll('.step-line').forEach((el, i) => {
    el.classList.toggle('done', i + 1 < step);
  });
}

// ─── Step 1: Form Validation & Submission ───
async function handleRegisterSubmit(e) {
  e.preventDefault();

  const form = document.getElementById('registerForm');
  const btn = document.getElementById('registerBtn');
  const name = form.name.value.trim();
  const blood = form.blood.value;
  const age = form.age.value.trim();
  const dob = form.dob.value;
  const city = form.city.value.trim();
  const place = form.place.value.trim();
  const location = form.location.value.trim();
  const email = form.email.value.trim();
  const phone = form.phone.value.trim();
  const available = form.available.value;

  // Validate
  if (!name || !blood || !age || !dob || !city || !email || !phone) {
    toast('Please fill all required fields.', 'error');
    return;
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    toast('Please enter a valid email address.', 'error');
    return;
  }
  if (!/^\d{10}$/.test(phone)) {
    toast('Phone must be 10 digits.', 'error');
    return;
  }
  if (parseInt(age) < 18 || parseInt(age) > 65) {
    toast('Donors must be between 18 and 65 years old.', 'warning');
    return;
  }

  pendingFormData = { name, blood, age, dob, city, place, location, email, phone, available };

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Registering...';

  try {
    const res = await fetch(REGISTER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pendingFormData)
    });

    const data = await res.json();

    if (res.ok) {
      toast('Registered successfully! 🎉', 'success');
      showStep(2);  // Show success step
      startSuccessAnimation();
    } else {
      toast(data.message || 'Registration failed. Please try again.', 'error');
    }
  } catch (err) {
    console.error(err);
    toast('Could not connect to server. Is n8n running?', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '🩸 Register as Donor';
  }
}

// ─── Success Animation ───
function startSuccessAnimation() {
  const icon = document.getElementById('successIcon');
  if (icon) {
    icon.style.animation = 'none';
    setTimeout(() => {
      icon.style.animation = 'heartbeat 1.5s ease-in-out infinite';
    }, 10);
  }
}

// ─── Blood Group Color Helper ───
function getBloodColor(bg) {
  const colors = {
    'A+': '#E53E3E', 'A-': '#C53030',
    'B+': '#DD6B20', 'B-': '#C05621',
    'AB+': '#805AD5', 'AB-': '#6B46C1',
    'O+': '#3182CE', 'O-': '#2B6CB0'
  };
  return colors[bg] || '#E53E3E';
}

// ─── Init ───
document.addEventListener('DOMContentLoaded', () => {
  showStep(1);

  const form = document.getElementById('registerForm');
  if (form) form.addEventListener('submit', handleRegisterSubmit);

  // Phone number: digits only
  const phoneInput = document.getElementById('regPhone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    });
  }

  // Age: auto-calculate from DOB
  const dobInput = document.getElementById('regDob');
  const ageInput = document.getElementById('regAge');
  if (dobInput && ageInput) {
    dobInput.addEventListener('change', () => {
      const dob = new Date(dobInput.value);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
      ageInput.value = age;
    });
  }
});
