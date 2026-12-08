// ===== Client side form validation =====
// Two kinds of validation (see slides):
//  1. global validation when the form is submitted
//  2. live validation while the user fills in each field
// The messages are shown in the <span class="error"> next to each field.

const form = document.getElementById("myform");
const successMsg = document.getElementById("formSuccess");

// ----- Regular expressions used by the rules -----
const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const postcodePattern = /^\d{4}-\d{3}$/;
const cardNumberPattern = /^\d{13,19}$/;
const cvvPattern = /^\d{3,4}$/;

// ----- Validation rules -----
// Each rule receives the field's value and returns the error message,
// or an empty string ("") when the value is valid.

function required(message) {
  return value => value.trim() === "" ? message : "";
}

function validateEmail(value) {
  if (value.trim() === "") return "Please enter your email address.";
  if (!emailPattern.test(value.trim())) {
    return "Please enter a valid email address (e.g. username@domain.com).";
  }
  return "";
}

function validatePostcode(value) {
  if (value.trim() === "") return "Please enter your postal code.";
  if (!postcodePattern.test(value.trim())) {
    return "Use the format DDDD-DDD (e.g. 4900-348).";
  }
  return "";
}

function validateCountry(value) {
  return value === "" ? "Please select your country." : "";
}

function validateCardNumber(value) {
  if (value.trim() === "") return "Please enter your card number.";
  if (!cardNumberPattern.test(value.trim())) {
    return "The card number must have 13 to 19 digits (numbers only, no spaces).";
  }
  return "";
}

// Browsers that support <input type="month"> give the value as "YYYY-MM".
// Browsers that don't (e.g. Firefox) show a text box, so we also accept "MM/YYYY".
function validateExpiry(value) {
  const text = value.trim();
  if (text === "") return "Please enter the card expiry date.";

  let year;
  let month;
  let parts = text.match(/^(\d{4})-(\d{2})$/);       // YYYY-MM
  if (parts) {
    year = Number(parts[1]);
    month = Number(parts[2]);
  } else {
    parts = text.match(/^(\d{2})\/(\d{4})$/);         // MM/YYYY
    if (!parts) return "Use the format MM/YYYY (e.g. 05/2028).";
    month = Number(parts[1]);
    year = Number(parts[2]);
  }

  if (month < 1 || month > 12) return "The month must be between 01 and 12.";

  // A card is valid until the end of its expiry month
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;          // getMonth() starts at 0
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return "This card has expired.";
  }
  return "";
}

function validateCvv(value) {
  if (value.trim() === "") return "Please enter the CVV.";
  if (!cvvPattern.test(value.trim())) {
    return "The CVV must have 3 or 4 digits (on the back of the card).";
  }
  return "";
}

// Field id -> rule. Optional fields (title, state) are not in this list.
const textRules = {
  firstname: required("Please enter your first name."),
  lastname: required("Please enter your last name."),
  email: validateEmail,
  street: required("Please enter your street."),
  city: required("Please enter your city."),
  postcode: validatePostcode,
  loc: validateCountry,
  cardnumber: validateCardNumber,
  expiry: validateExpiry,
  cvv: validateCvv
};

// ----- Showing / clearing errors -----

// Shows the message (or clears it) and marks the field as valid/invalid.
// setCustomValidity() is part of the Constraint Validation API: it keeps the
// browser's own validity state in line with our rules.
function showResult(field, errorId, message) {
  const errorElement = document.getElementById(errorId);
  errorElement.textContent = message;
  field.setCustomValidity(message);
  field.setAttribute("aria-invalid", message === "" ? "false" : "true");
  return message === "";
}

// Each validateX() function returns true when the field is valid.

function validateTextField(id) {
  const field = document.getElementById(id);
  const message = textRules[id](field.value);
  return showResult(field, id + "Error", message);
}

function validateCardType() {
  const chosen = form.querySelector('input[name="cardtype"]:checked');
  const firstRadio = document.getElementById("visa");
  const message = chosen ? "" : "Please choose your credit card type.";
  return showResult(firstRadio, "cardtypeError", message);
}

function validateTerms() {
  const terms = document.getElementById("terms");
  const message = terms.checked ? "" : "You must agree to the terms and conditions.";
  return showResult(terms, "termsError", message);
}

// ----- 1. Live validation -----

Object.keys(textRules).forEach(id => {
  const field = document.getElementById(id);

  // When the user leaves the field, validate it
  field.addEventListener("blur", () => {
    field.dataset.touched = "true";
    validateTextField(id);
  });

  // While typing, only re-validate fields the user has already left once,
  // so we don't show an error before they had the chance to finish typing
  field.addEventListener("input", () => {
    successMsg.hidden = true;
    if (field.dataset.touched) validateTextField(id);
  });

  // Selects and <input type="month"> pickers fire "change"
  field.addEventListener("change", () => {
    field.dataset.touched = "true";
    validateTextField(id);
  });
});

form.querySelectorAll('input[name="cardtype"]').forEach(radio => {
  radio.addEventListener("change", validateCardType);
});

document.getElementById("terms").addEventListener("change", validateTerms);

// ----- 2. Global validation on submit -----

form.addEventListener("submit", event => {
  event.preventDefault();                     // stop the submission for now
  let formIsValid = true;                     // flag about the form's validity

  // Validate every field (no shortcut: all errors are shown at once)
  Object.keys(textRules).forEach(id => {
    document.getElementById(id).dataset.touched = "true";
    if (!validateTextField(id)) formIsValid = false;
  });
  if (!validateCardType()) formIsValid = false;
  if (!validateTerms()) formIsValid = false;

  if (!formIsValid) {
    successMsg.hidden = true;
    // Move the cursor to the first field with an error
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  // All fields are valid.
  // GitHub Pages only hosts static files, so there is no server to receive
  // the data: we show a confirmation instead of calling form.submit().
  successMsg.hidden = false;
});
