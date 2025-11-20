// Simple country-state-city data for demo
const locationData = {
  "India": {
    "Maharashtra": ["Pune", "Mumbai", "Nagpur"],
    "Karnataka": ["Bengaluru", "Mysore"],
    "Telangana": ["Hyderabad", "Warangal"]
  },
  "USA": {
    "California": ["San Francisco", "Los Angeles"],
    "Texas": ["Austin", "Dallas"]
  },
  "Other": {
    "State1": ["City1","City2"]
  }
};

const form = document.getElementById('regForm');
const submitBtn = document.getElementById('submitBtn');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirmPassword');
const countrySelect = document.getElementById('country');
const stateSelect = document.getElementById('state');
const citySelect = document.getElementById('city');
const strengthMeter = document.getElementById('strengthMeter');
const strengthText = document.getElementById('strengthText');

function isDisposable(email){
  const disposables = ["tempmail.com","mailinator.com","10minutemail.com"];
  return disposables.some(d => email.endsWith('@'+d));
}

function phoneMatchesCountry(country, phone) {
  if(!phone) return false;
  if(country === "India") return /^\+91[6-9]\d{9}$/.test(phone);
  if(country === "USA") return /^\+1\d{10}$/.test(phone);
  return /^\+\d{6,15}$/.test(phone);
}

function passwordStrength(pw){
  let score = 0;
  if(pw.length >= 8) score++;
  if(/[A-Z]/.test(pw)) score++;
  if(/[0-9]/.test(pw)) score++;
  if(/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

function validateField(){
  let valid = true;
  // first name
  if(!document.getElementById('firstName').value.trim()){
    document.getElementById('errFirstName').innerText = "First name is required";
    valid = false;
  } else document.getElementById('errFirstName').innerText = "";

  // last name
  if(!document.getElementById('lastName').value.trim()){
    document.getElementById('errLastName').innerText = "Last name is required";
    valid = false;
  } else document.getElementById('errLastName').innerText = "";

  // email
  const email = emailInput.value.trim();
  if(!email){
    document.getElementById('errEmail').innerText = "Email is required";
    valid = false;
  } else if(isDisposable(email)){
    document.getElementById('errEmail').innerText = "Disposable emails not allowed";
    valid = false;
  } else document.getElementById('errEmail').innerText = "";

  // phone
  const country = countrySelect.value;
  if(!phoneInput.value.trim()){
    document.getElementById('errPhone').innerText = "Phone required";
    valid = false;
  } else if(!phoneMatchesCountry(country, phoneInput.value.trim())){
    document.getElementById('errPhone').innerText = "Phone format does not match country";
    valid = false;
  } else document.getElementById('errPhone').innerText = "";

  // gender
  if(!form.gender.value){
    document.getElementById('errGender').innerText = "Please select gender";
    valid = false;
  } else document.getElementById('errGender').innerText = "";

  // country/state/city
  if(!country){ document.getElementById('errCountry').innerText = "Select country"; valid=false;} else document.getElementById('errCountry').innerText = "";
  if(!stateSelect.value){ document.getElementById('errState').innerText = "Select state"; valid=false;} else document.getElementById('errState').innerText = "";
  if(!citySelect.value){ document.getElementById('errCity').innerText = "Select city"; valid=false;} else document.getElementById('errCity').innerText = "";

  // password
  const pw = passwordInput.value;
  const cpw = confirmInput.value;
  const s = passwordStrength(pw);
  strengthMeter.value = s;
  strengthText.innerText = ["Very weak","Weak","Okay","Good","Strong"][s];
  if(s < 2){ document.getElementById('errPassword').innerText = "Password too weak"; valid=false;} else document.getElementById('errPassword').innerText = "";

  if(pw !== cpw){ document.getElementById('errConfirmPassword').innerText = "Passwords do not match"; valid=false;} else document.getElementById('errConfirmPassword').innerText = "";

  // terms
  if(!document.getElementById('terms').checked){ document.getElementById('errTerms').innerText = "You must accept terms"; valid=false;} else document.getElementById('errTerms').innerText = "";

  submitBtn.disabled = !valid;
  return valid;
}

// populate states when country changes
countrySelect.addEventListener('change', (e) => {
  const c = e.target.value;
  stateSelect.innerHTML = `<option value="">Select State</option>`;
  citySelect.innerHTML = `<option value="">Select City</option>`;
  if(locationData[c]){
    Object.keys(locationData[c]).forEach(st => {
      const opt = document.createElement('option'); opt.value = st; opt.text = st; stateSelect.appendChild(opt);
    });
  }
  validateField();
});

stateSelect.addEventListener('change', (e) => {
  const c = countrySelect.value;
  const s = e.target.value;
  citySelect.innerHTML = `<option value="">Select City</option>`;
  if(locationData[c] && locationData[c][s]){
    locationData[c][s].forEach(city => {
      const opt = document.createElement('option'); opt.value = city; opt.text = city; citySelect.appendChild(opt);
    });
  }
  validateField();
});

// live validation listeners
[...document.querySelectorAll('input, select')].forEach(el => el.addEventListener('input', validateField));
[...document.querySelectorAll('input[type=radio]')].forEach(el => el.addEventListener('change', validateField));

form.addEventListener('submit', (e) => {
  e.preventDefault();
  // show success alert and reset form
  const alert = document.getElementById('alert');
  alert.className = 'alert success';
  alert.innerText = "Registration Successful! Your profile has been submitted successfully.";
  alert.classList.remove('hidden');

  // capture data to console (simulate backend)
  const data = {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    email: emailInput.value,
    phone: phoneInput.value,
    country: countrySelect.value,
    state: stateSelect.value,
    city: citySelect.value
  };
  console.log("Form submitted data:", data);

  // reset form after short delay
  setTimeout(() => { form.reset(); strengthMeter.value = 0; strengthText.innerText = ""; submitBtn.disabled = true; stateSelect.innerHTML = `<option value="">Select State</option>`; citySelect.innerHTML = `<option value="">Select City</option>`; alert.classList.add('hidden'); }, 1800);
});
