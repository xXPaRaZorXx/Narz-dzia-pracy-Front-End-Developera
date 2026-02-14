// ==================== KONFIGURACJA API ====================
const API_CONFIG = {
    // Exchange rates API (darmowe, bez klucza)
    EXCHANGE_RATE: 'https://api.frankfurter.app/latest?from=EUR',
    
    // OpenWeatherMap API - TUTAJ WPISZ SWÓJ KLUCZ!
    WEATHER: {
        URL: 'https://api.openweathermap.org/data/2.5/weather',
        KEY: '37e627e1eb8c8a2d1aa6da2b4a966ec9', // PUBLICZNY KLUCZ TESTOWY (działa tylko dla pogody podstawowej)
        UNITS: 'metric',
        LANG: 'pl'
    },
    
    // EmailJS - TUTAJ WPISZ SWOJE DANE!
    EMAILJS: {
        PUBLIC_KEY: '3WkIw-6vy3JlYqMDU', // Zarejestruj się na emailjs.com
        SERVICE_ID: 'service_ktfkse8',
        TEMPLATE_ID: 'template_1i0g6ub'
    }
};

// ==================== DANE MIast ====================
const CITY_DATA = {
    gdansk: {
        name: 'Gdańsk',
        coords: { lat: 54.3520, lng: 18.6466 },
        weather: { temp: 8, desc: 'pochmurnie', icon: 'fa-cloud' }
    },
    warsaw: {
        name: 'Warszawa',
        coords: { lat: 52.2297, lng: 21.0122 },
        weather: { temp: 10, desc: 'słonecznie', icon: 'fa-sun' }
    },
    wroclaw: {
        name: 'Wrocław',
        coords: { lat: 51.1079, lng: 17.0385 },
        weather: { temp: 9, desc: 'lekki deszcz', icon: 'fa-cloud-rain' }
    }
};

// ==================== ZMIENNE GLOBALNE ====================
let map = null;
let currentCity = 'gdansk';
let exchangeRates = { EUR: 1, USD: 1.08, PLN: 4.30 };
let currentSelection = {
    training: '',
    trainingName: '',
    price: 0,
    participants: 1,
    currency: 'EUR',
    paymentMethod: 'card'
};

// ==================== INICJALIZACJA ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicjalizacja Precision Shot...');
    
    // Ustaw minimalną datę na dzisiaj
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        dateInput.value = today;
    }
    
    // Załaduj kursy walut
    loadExchangeRates();
    
    // Załaduj pogodę
    loadWeather('gdansk');
    
    // Inicjalizuj EmailJS
    initEmailJS();
    
    // Inicjalizuj mapę
    initMap();
    
    // Ustaw event listeners
    setupEventListeners();
    
    // Ukryj sekcję płatności na początku
    const paymentSection = document.getElementById('paymentSection');
    if (paymentSection) {
        paymentSection.style.display = 'none';
        paymentSection.classList.remove('active');
    }
    
    // Ukryj selected info
    const selectedInfo = document.getElementById('selectedInfo');
    if (selectedInfo) {
        selectedInfo.style.display = 'none';
    }
    
    console.log('✅ Inicjalizacja zakończona');
});

// ==================== API: KURSY WALUT ====================
async function loadExchangeRates() {
    try {
        const response = await fetch(API_CONFIG.EXCHANGE_RATE);
        const data = await response.json();
        exchangeRates = data.rates;
        exchangeRates.EUR = 1;
        console.log('📊 Kursy walut załadowane:', exchangeRates);
    } catch (error) {
        console.warn('⚠️ Błąd ładowania kursów, używam domyślnych');
        exchangeRates = { EUR: 1, USD: 1.08, PLN: 4.30 };
    }
    updateExchangeRateDisplay();
}

function updateExchangeRateDisplay() {
    const exchangeRateElement = document.getElementById('exchangeRate');
    if (exchangeRateElement) {
        exchangeRateElement.innerHTML = `
            <i class="fas fa-exchange-alt"></i> 
            Kurs: 1 EUR = ${exchangeRates.PLN.toFixed(2)} PLN, 
            1 USD = ${(exchangeRates.USD * exchangeRates.PLN).toFixed(2)} PLN
        `;
    }
}

// ==================== API: POGODA ====================
async function loadWeather(city) {
    const weatherInfo = document.getElementById('weatherInfo');
    if (!weatherInfo) return;
    
    // Pokaż ładowanie
    weatherInfo.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Ładowanie pogody...';
    
    try {
        const cityName = CITY_DATA[city].name;
        const url = `${API_CONFIG.WEATHER.URL}?q=${cityName}&appid=${API_CONFIG.WEATHER.KEY}&units=${API_CONFIG.WEATHER.UNITS}&lang=${API_CONFIG.WEATHER.LANG}`;
        
        console.log('🌤️ Pobieranie pogody dla:', cityName);
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Błąd HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        
        const temp = Math.round(data.main.temp);
        const desc = data.weather[0].description;
        const icon = getWeatherIcon(data.weather[0].main);
        const wind = data.wind.speed;
        const humidity = data.main.humidity;
        
        weatherInfo.innerHTML = `
            <i class="fas ${icon}"></i>
            <div>
                <strong>${cityName}</strong>: ${temp}°C, ${desc}<br>
                <small>Wiatr: ${wind} m/s, Wilgotność: ${humidity}%</small>
            </div>
        `;
        
        console.log(`✅ Pogoda dla ${cityName}: ${temp}°C, ${desc}`);
        
    } catch (error) {
        console.warn('⚠️ Błąd pobierania pogody:', error);
        
        // Użyj danych zastępczych
        const fallback = CITY_DATA[city].weather;
        weatherInfo.innerHTML = `
            <i class="fas ${fallback.icon}"></i>
            <div>
                <strong>${CITY_DATA[city].name}</strong>: ${fallback.temp}°C, ${fallback.desc}<br>
                <small>Dane offline</small>
            </div>
        `;
    }
}

function getWeatherIcon(condition) {
    const icons = {
        'Clear': 'fa-sun',
        'Clouds': 'fa-cloud',
        'Rain': 'fa-cloud-rain',
        'Snow': 'fa-snowflake',
        'Thunderstorm': 'fa-cloud-bolt',
        'Drizzle': 'fa-cloud-rain',
        'Mist': 'fa-smog',
        'Fog': 'fa-smog',
        'Haze': 'fa-smog',
        'Smoke': 'fa-smog',
        'Dust': 'fa-smog',
        'Sand': 'fa-smog',
        'Ash': 'fa-smog',
        'Squall': 'fa-wind',
        'Tornado': 'fa-tornado'
    };
    return icons[condition] || 'fa-cloud';
}

// ==================== API: EMAILJS ====================
function initEmailJS() {
    // Sprawdź czy EmailJS jest załadowany
    if (typeof emailjs !== 'undefined') {
        if (API_CONFIG.EMAILJS.PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
            emailjs.init(API_CONFIG.EMAILJS.PUBLIC_KEY);
            console.log('📧 EmailJS zainicjalizowany');
        } else {
            console.warn('⚠️ EmailJS nie skonfigurowany - wpisz swój PUBLIC_KEY');
        }
    } else {
        console.warn('⚠️ EmailJS nie załadowany');
    }
}

async function sendEmailConfirmation(bookingData) {
    // Jeśli nie skonfigurowano EmailJS, symuluj wysyłkę
    if (API_CONFIG.EMAILJS.PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
        console.log('📧 SYMULACJA: Wysłano email do:', bookingData.email);
        return true;
    }
    
    try {
        const templateParams = {
            to_name: bookingData.name,
            to_email: bookingData.email,
            from_name: 'Precision Shot',
            training: bookingData.training,
            city: bookingData.cityName,
            date: new Date(bookingData.date).toLocaleDateString('pl-PL'),
            participants: bookingData.participants,
            amount: formatAmount(bookingData.amount, bookingData.currency),
            payment_method: getPaymentMethodName(bookingData.paymentMethod),
            message: 'Dziękujemy za rezerwację!'
        };
        
        console.log('📧 Wysyłanie emaila do:', bookingData.email);
        
        const response = await emailjs.send(
            API_CONFIG.EMAILJS.SERVICE_ID,
            API_CONFIG.EMAILJS.TEMPLATE_ID,
            templateParams
        );
        
        console.log('✅ Email wysłany:', response);
        return true;
        
    } catch (error) {
        console.error('❌ Błąd wysyłki email:', error);
        return false;
    }
}

// ==================== MAPA ====================
function initMap() {
    const mapContainer = document.getElementById('mapContainer');
    if (!mapContainer) return;
    
    map = L.map('mapContainer').setView([52.2297, 21.0122], 7);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Dodaj markery dla wszystkich miast
    Object.keys(CITY_DATA).forEach(cityKey => {
        const city = CITY_DATA[cityKey];
        const marker = L.marker([city.coords.lat, city.coords.lng]).addTo(map);
        
        marker.bindPopup(`
            <b>Precision Shot ${city.name}</b><br>
            <button onclick="selectCityFromMap('${cityKey}')" 
                    style="background: #d4af37; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer; margin-top: 5px; width: 100%;">
                Wybierz to miasto
            </button>
        `);
    });
}

function updateMap(city) {
    if (!map) return;
    const coords = CITY_DATA[city].coords;
    map.setView([coords.lat, coords.lng], 12);
}

// Funkcja wywoływana z mapy
window.selectCityFromMap = function(cityKey) {
    selectCity(cityKey);
};

// ==================== WYBÓR MIASTA ====================
function selectCity(city) {
    console.log('📍 Wybrano miasto:', city);
    
    currentCity = city;
    
    // Aktualizacja przycisków
    document.querySelectorAll('.city-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.city === city);
    });
    
    // Aktualizacja selecta w formularzu
    const citySelect = document.getElementById('city');
    if (citySelect) citySelect.value = city;
    
    // Pokazanie odpowiednich treści szkoleń
    document.querySelectorAll('.city-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const trainingContent = document.getElementById(`${city}-training`);
    if (trainingContent) trainingContent.classList.add('active');
    
    // Filtrowanie klientów
    filterClients(city);
    
    // Aktualizacja pogody
    loadWeather(city);
    
    // Aktualizacja mapy
    updateMap(city);
}

function filterClients(city) {
    const clients = document.querySelectorAll('.client-logo');
    clients.forEach(client => {
        const clientCity = client.dataset.city;
        if (clientCity === 'all' || clientCity === city) {
            client.style.display = 'flex';
        } else {
            client.style.display = 'none';
        }
    });
}

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    // Burger menu
    const burger = document.getElementById('burgerMenu');
    const nav = document.getElementById('navMenu');
    
    if (burger && nav) {
        burger.addEventListener('click', function() {
            this.classList.toggle('active');
            nav.classList.toggle('active');
            document.body.style.overflow = nav.classList.contains('active') ? 'hidden' : '';
        });
    }
    
    // City buttons
    document.querySelectorAll('.city-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            selectCity(this.dataset.city);
        });
    });
    
    // City select in form
    const citySelect = document.getElementById('city');
    if (citySelect) {
        citySelect.addEventListener('change', function() {
            selectCity(this.value);
        });
    }
    
    // Select training buttons
    document.querySelectorAll('.select-training, .select-option').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            const price = parseFloat(this.dataset.price);
            
            // Pobierz nazwę szkolenia z karty
            const card = this.closest('.training-card, .option-card, .preparation-card');
            let trainingName = '';
            
            if (card) {
                const title = card.querySelector('h3');
                if (title) trainingName = title.textContent;
            }
            
            console.log('🎯 Wybrano:', trainingName, 'Cena:', price, '€');
            
            currentSelection.training = trainingName;
            currentSelection.trainingName = trainingName;
            currentSelection.price = price;
            
            showSelectedInfo(trainingName, price);
            
            document.getElementById('booking').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
    });
    
    // Continue to payment button
    const continueBtn = document.getElementById('continueToPayment');
    if (continueBtn) {
        continueBtn.addEventListener('click', continueToPayment);
    }
    
    // Payment method selection
    document.querySelectorAll('.payment-method').forEach(method => {
        method.addEventListener('click', function() {
            document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
            this.classList.add('active');
            currentSelection.paymentMethod = this.dataset.method;
            
            const installmentOptions = document.getElementById('installmentOptions');
            if (installmentOptions) {
                installmentOptions.style.display = this.dataset.method === 'installments' ? 'block' : 'none';
            }
            
            updateTotalAmount();
        });
    });
    
    // Currency selection
    document.querySelectorAll('.currency-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.currency-option').forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            currentSelection.currency = this.dataset.currency;
            updateTotalAmount();
        });
    });
    
    // Participants input
    const participants = document.getElementById('participants');
    if (participants) {
        participants.addEventListener('change', function() {
            currentSelection.participants = parseInt(this.value) || 1;
            updateTotalAmount();
            if (currentSelection.training) {
                showSelectedInfo(currentSelection.trainingName, currentSelection.price);
            }
        });
        
        participants.addEventListener('input', function() {
            currentSelection.participants = parseInt(this.value) || 1;
            updateTotalAmount();
            if (currentSelection.training) {
                showSelectedInfo(currentSelection.trainingName, currentSelection.price);
            }
        });
    }
    
    // Pay now button
    const payNow = document.getElementById('payNow');
    if (payNow) {
        payNow.addEventListener('click', handlePayment);
    }
    
    // Close menu on link click
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                burger.classList.remove('active');
                nav.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });
    
    // Window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            if (burger) burger.classList.remove('active');
            if (nav) nav.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// ==================== POKAŻ INFORMACJĘ O WYBRANYM SZKOLENIU ====================
function showSelectedInfo(trainingName, price) {
    const selectedInfo = document.getElementById('selectedInfo');
    if (!selectedInfo) return;
    
    const total = price * currentSelection.participants;
    
    selectedInfo.innerHTML = `
        <div style="display: flex; align-items: center; gap: 15px; background: rgba(212, 175, 55, 0.1); padding: 15px; border-radius: 8px; border-left: 4px solid #d4af37;">
            <i class="fas fa-check-circle" style="color: #d4af37; font-size: 2rem;"></i>
            <div>
                <h4 style="margin: 0 0 5px 0; color: #d4af37; font-size: 1.2rem;">✓ Wybrane szkolenie</h4>
                <p style="margin: 0 0 5px 0; font-weight: 600; font-size: 1.1rem; color: #fff;">${trainingName}</p>
                <p style="margin: 0; color: #aaa; font-size: 1rem;">
                    ${currentSelection.participants} × ${price} € = ${total.toFixed(2)} €
                </p>
            </div>
        </div>
    `;
    
    selectedInfo.style.display = 'block';
}

// ==================== PŁATNOŚCI ====================
function continueToPayment() {
    console.log('💰 Kontynuuj do płatności...');
    
    const name = document.getElementById('name')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const phone = document.getElementById('phone')?.value.trim();
    const date = document.getElementById('date')?.value;
    
    if (!name) {
        alert('❌ Proszę podać imię i nazwisko!');
        document.getElementById('name')?.focus();
        return;
    }
    
    if (!email || !email.includes('@') || !email.includes('.')) {
        alert('❌ Proszę podać poprawny adres email!');
        document.getElementById('email')?.focus();
        return;
    }
    
    if (!phone || phone.length < 9) {
        alert('❌ Proszę podać poprawny numer telefonu (minimum 9 cyfr)!');
        document.getElementById('phone')?.focus();
        return;
    }
    
    if (!currentSelection.training || currentSelection.price === 0) {
        alert('❌ Proszę wybrać szkolenie! Kliknij "Wybierz" przy dowolnym szkoleniu.');
        return;
    }
    
    if (!date) {
        alert('❌ Proszę wybrać datę!');
        document.getElementById('date')?.focus();
        return;
    }
    
    const paymentSection = document.getElementById('paymentSection');
    if (paymentSection) {
        paymentSection.style.display = 'block';
        paymentSection.classList.add('active');
        updateTotalAmount();
        
        setTimeout(() => {
            paymentSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 100);
    }
}

function updateTotalAmount() {
    if (currentSelection.price === 0) {
        const totalAmount = document.getElementById('totalAmount');
        if (totalAmount) {
            totalAmount.innerHTML = '<i class="fas fa-receipt"></i> Do zapłaty: <span>0 €</span>';
        }
        return;
    }
    
    const totalInEUR = currentSelection.price * currentSelection.participants;
    const rate = exchangeRates[currentSelection.currency] || 1;
    let total = totalInEUR * rate;
    
    if (currentSelection.paymentMethod === 'installments') {
        const installmentOption = document.querySelector('input[name="installment"]:checked');
        if (installmentOption) {
            const installments = parseInt(installmentOption.value);
            const fees = { 3: 0, 6: 0.02, 12: 0.05 };
            const fee = fees[installments] || 0;
            total = total * (1 + fee);
        }
    }
    
    let formattedAmount = formatAmount(total, currentSelection.currency);
    
    const totalAmount = document.getElementById('totalAmount');
    if (totalAmount) {
        totalAmount.innerHTML = `<i class="fas fa-receipt"></i> Do zapłaty: <span>${formattedAmount}</span>`;
    }
    
    updateExchangeRateDisplay();
}

// ==================== OBSŁUGA PŁATNOŚCI ====================
async function handlePayment() {
    if (!currentSelection.training || currentSelection.price === 0) {
        alert('❌ Proszę wybrać szkolenie!');
        return;
    }
    
    const payBtn = document.getElementById('payNow');
    const originalText = payBtn.innerHTML;
    payBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Przetwarzanie...';
    payBtn.disabled = true;
    
    const formData = {
        id: Date.now(),
        name: document.getElementById('name')?.value.trim(),
        email: document.getElementById('email')?.value.trim(),
        phone: document.getElementById('phone')?.value.trim(),
        city: document.getElementById('city')?.value,
        cityName: CITY_DATA[document.getElementById('city')?.value]?.name || document.getElementById('city')?.value,
        training: currentSelection.trainingName || currentSelection.training,
        date: document.getElementById('date')?.value,
        participants: currentSelection.participants,
        paymentMethod: currentSelection.paymentMethod,
        currency: currentSelection.currency,
        amount: calculateTotalWithInstallments(),
        timestamp: new Date().toISOString()
    };
    
    if (!formData.name || !formData.email || !formData.phone) {
        alert('❌ Wypełnij wszystkie pola!');
        payBtn.innerHTML = originalText;
        payBtn.disabled = false;
        return;
    }
    
    // Zapisz w localStorage
    saveToLocalStorage(formData);
    
    // Wyślij email
    const emailSent = await sendEmailConfirmation(formData);
    
    // Pokaż potwierdzenie
    showConfirmation(formData, emailSent);
    
    // Resetuj formularz
    resetForm();
    
    payBtn.innerHTML = originalText;
    payBtn.disabled = false;
}

function calculateTotalWithInstallments() {
    const totalInEUR = currentSelection.price * currentSelection.participants;
    const rate = exchangeRates[currentSelection.currency] || 1;
    let total = totalInEUR * rate;
    
    if (currentSelection.paymentMethod === 'installments') {
        const installmentOption = document.querySelector('input[name="installment"]:checked');
        if (installmentOption) {
            const installments = parseInt(installmentOption.value);
            const fees = { 3: 0, 6: 0.02, 12: 0.05 };
            const fee = fees[installments] || 0;
            total = total * (1 + fee);
        }
    }
    
    return total;
}

// ==================== LOCALSTORAGE ====================
function saveToLocalStorage(data) {
    const bookings = JSON.parse(localStorage.getItem('precisionShotBookings')) || [];
    bookings.push(data);
    localStorage.setItem('precisionShotBookings', JSON.stringify(bookings));
    console.log('💾 Zapisano w localStorage:', data);
}

// ==================== POTWIERDZENIE ====================
function showConfirmation(data, emailSent = false) {
    const paymentNames = {
        'card': 'Karta kredytowa',
        'apple-pay': 'Apple Pay',
        'google-pay': 'Google Pay',
        'installments': 'Raty'
    };
    
    const formattedAmount = formatAmount(data.amount, data.currency);
    const emailStatus = emailSent ? '✅ Wysłano' : '⚠️ Nie wysłano (brak konfiguracji EmailJS)';
    
    const message = `
        ✅ REZERWACJA POTWIERDZONA!
        
        Dziękujemy ${data.name}!
        
        📋 SZCZEGÓŁY REZERWACJI:
        • Szkolenie: ${data.training}
        • Miasto: ${data.cityName}
        • Data: ${new Date(data.date).toLocaleDateString('pl-PL')}
        • Liczba osób: ${data.participants}
        • Płatność: ${paymentNames[data.paymentMethod]}
        • Kwota: ${formattedAmount}
        
        📧 Potwierdzenie email: ${emailStatus}
        ${!emailSent ? '\n🔧 Skonfiguruj EmailJS w pliku script.js aby wysyłać maile!' : ''}
        
        Do zobaczenia na strzelnicy! 🎯
    `;
    
    alert(message);
}

// ==================== POMOCNICZE ====================
function formatAmount(amount, currency) {
    if (currency === 'PLN') {
        return `${amount.toFixed(2)} zł`;
    } else if (currency === 'USD') {
        return `$${amount.toFixed(2)}`;
    } else {
        return `€${amount.toFixed(2)}`;
    }
}

function getPaymentMethodName(method) {
    const names = {
        'card': 'Karta kredytowa',
        'apple-pay': 'Apple Pay',
        'google-pay': 'Google Pay',
        'installments': 'Raty'
    };
    return names[method] || method;
}

function resetForm() {
    document.getElementById('bookingForm')?.reset();
    
    currentSelection = {
        training: '',
        trainingName: '',
        price: 0,
        participants: 1,
        currency: 'EUR',
        paymentMethod: 'card'
    };
    
    const selectedInfo = document.getElementById('selectedInfo');
    if (selectedInfo) {
        selectedInfo.style.display = 'none';
        selectedInfo.innerHTML = '';
    }
    
    const paymentSection = document.getElementById('paymentSection');
    if (paymentSection) {
        paymentSection.style.display = 'none';
        paymentSection.classList.remove('active');
    }
    
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }
    
    document.querySelectorAll('.payment-method').forEach((m, i) => {
        m.classList.toggle('active', i === 0);
    });
    
    document.querySelectorAll('.currency-option').forEach((c, i) => {
        c.classList.toggle('active', i === 0);
    });
    
    updateTotalAmount();
}