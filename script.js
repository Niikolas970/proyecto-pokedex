// ==========================================================================
// Configuración general
// ==========================================================================
const POKEMON_MIN_ID = 1;
const POKEMON_MAX_ID = 1010; // Hasta la novena generación

// Colores oficiales por tipo de Pokémon (se usan como acento de la interfaz)
const TYPE_COLORS = {
    normal: '#a8a878',
    fire: '#f08030',
    water: '#6890f0',
    electric: '#f8d030',
    grass: '#78c850',
    ice: '#98d8d8',
    fighting: '#c03028',
    poison: '#a040a0',
    ground: '#e0c068',
    flying: '#a890f0',
    psychic: '#f85888',
    bug: '#a8b820',
    rock: '#b8a038',
    ghost: '#705898',
    dragon: '#7038f8',
    dark: '#705848',
    steel: '#b8b8d0',
    fairy: '#ee99ac'
};

// Estado de la aplicación
let currentId = 1;
let currentPokemon = null;
let isShowingShiny = false;

// Un único objeto Audio reutilizado para todos los gritos (evita crear uno nuevo en cada clic)
const pokemonCry = new Audio();

// ==========================================================================
// Referencias al DOM
// ==========================================================================
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shinyToggle = document.getElementById('shinyToggle');
const soundBtn = document.getElementById('soundBtn');

const pokemonImage = document.getElementById('pokemonImage');
const glow = document.getElementById('glow');
const loader = document.getElementById('loader');
const notFound = document.getElementById('notFound');
const pokemonContent = document.getElementById('pokemonContent');

const pokeNumber = document.getElementById('pokeNumber');
const pokeName = document.getElementById('pokeName');
const typeBadges = document.getElementById('typeBadges');
const description = document.getElementById('description');
const weightEl = document.getElementById('weight');
const heightEl = document.getElementById('height');
const abilitiesEl = document.getElementById('abilities');
const statsEl = document.getElementById('stats');

// ==========================================================================
// Funciones auxiliares
// ==========================================================================
function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function setLoading(isLoading) {
    loader.style.display = isLoading ? 'flex' : 'none';
    if (isLoading) {
        notFound.style.display = 'none';
        pokemonContent.style.visibility = 'hidden';
        pokemonImage.style.visibility = 'hidden';
    }
}

function showNotFound() {
    notFound.style.display = 'flex';
    pokemonContent.style.visibility = 'hidden';
    pokemonImage.style.visibility = 'hidden';
}

function showPokemon() {
    notFound.style.display = 'none';
    pokemonContent.style.visibility = 'visible';
    pokemonImage.style.visibility = 'visible';
}

// Aplica el color del tipo principal como acento visual de toda la tarjeta
function applyAccentColor(primaryType) {
    const color = TYPE_COLORS[primaryType] || TYPE_COLORS.normal;
    document.documentElement.style.setProperty('--accent', color);
}

// Actualiza el sonido disponible para el Pokémon actual (cries.latest o cries.legacy)
function updatePokemonCry(pokemonData) {
    const cryUrl = pokemonData.cries?.latest || pokemonData.cries?.legacy || null;

    if (!cryUrl) {
        console.warn('Este Pokémon no tiene grito disponible: ' + pokemonData.name);
        pokemonCry.src = '';
        soundBtn.disabled = true;
        return;
    }

    pokemonCry.src = cryUrl;
    soundBtn.disabled = false;
}

// ==========================================================================
// Renderizado
// ==========================================================================
function renderTypes(types) {
    typeBadges.innerHTML = '';
    types.forEach(function (typeInfo) {
        const typeName = typeInfo.type.name;
        const badge = document.createElement('span');
        badge.className = 'type-badge';
        badge.textContent = typeName;
        badge.style.backgroundColor = TYPE_COLORS[typeName] || TYPE_COLORS.normal;
        typeBadges.appendChild(badge);
    });
}

function renderAbilities(abilities) {
    abilitiesEl.innerHTML = '';
    abilities.forEach(function (abilityInfo) {
        const chip = document.createElement('span');
        chip.className = 'ability-chip';
        chip.textContent = abilityInfo.ability.name.replace('-', ' ');
        abilitiesEl.appendChild(chip);
    });
}

function renderStats(stats) {
    const statNameMap = {
        hp: 'HP',
        attack: 'ATK',
        defense: 'DEF',
        'special-attack': 'SP.A',
        'special-defense': 'SP.D',
        speed: 'SPD'
    };
    const MAX_STAT_VALUE = 200; // Referencia para calcular el ancho de la barra

    statsEl.innerHTML = '';
    stats.forEach(function (statInfo) {
        const statName = statNameMap[statInfo.stat.name] || statInfo.stat.name;
        const statValue = statInfo.base_stat;
        const percentage = Math.min((statValue / MAX_STAT_VALUE) * 100, 100);

        const row = document.createElement('div');
        row.className = 'stat-row';
        row.innerHTML =
            '<span class="stat-label">' + statName + '</span>' +
            '<div class="stat-bar-track"><div class="stat-bar-fill" style="width:' + percentage + '%"></div></div>' +
            '<span class="stat-value">' + statValue + '</span>';
        statsEl.appendChild(row);
    });
}

function getSpanishDescription(speciesData) {
    const entry = speciesData.flavor_text_entries.find(function (item) {
        return item.language.name === 'es';
    });
    if (!entry) return 'Descripción no disponible.';
    return entry.flavor_text.replace(/\f|\n/g, ' ');
}

function renderPokemon(pokemonData, speciesData) {
    currentPokemon = pokemonData;
    isShowingShiny = false;
    shinyToggle.checked = false;

    const primaryType = pokemonData.types[0].type.name;
    applyAccentColor(primaryType);

    pokemonImage.src = pokemonData.sprites.front_default;
    pokemonImage.alt = pokemonData.name;

    pokeNumber.textContent = '#' + String(pokemonData.id).padStart(3, '0');
    pokeName.textContent = capitalize(pokemonData.name);
    description.textContent = getSpanishDescription(speciesData);

    weightEl.textContent = (pokemonData.weight / 10) + ' kg';
    heightEl.textContent = (pokemonData.height / 10) + ' m';

    renderTypes(pokemonData.types);
    renderAbilities(pokemonData.abilities);
    renderStats(pokemonData.stats);
    updatePokemonCry(pokemonData);

    showPokemon();
}

// ==========================================================================
// Llamadas a la PokeAPI
// ==========================================================================
async function fetchPokemon(idOrName) {
    setLoading(true);
    try {
        const query = String(idOrName).toLowerCase().trim();

        const [pokemonResponse, speciesResponse] = await Promise.all([
            fetch('https://pokeapi.co/api/v2/pokemon/' + query),
            fetch('https://pokeapi.co/api/v2/pokemon-species/' + query)
        ]);

        if (!pokemonResponse.ok || !speciesResponse.ok) {
            throw new Error('Pokémon no encontrado');
        }

        const pokemonData = await pokemonResponse.json();
        const speciesData = await speciesResponse.json();

        currentId = pokemonData.id;
        renderPokemon(pokemonData, speciesData);
    } catch (error) {
        showNotFound();
    } finally {
        setLoading(false);
    }
}

// ==========================================================================
// Navegación entre Pokémon (con ciclo continuo)
// ==========================================================================
function goToNext() {
    currentId = currentId >= POKEMON_MAX_ID ? POKEMON_MIN_ID : currentId + 1;
    fetchPokemon(currentId);
}

function goToPrevious() {
    currentId = currentId <= POKEMON_MIN_ID ? POKEMON_MAX_ID : currentId - 1;
    fetchPokemon(currentId);
}

// ==========================================================================
// Eventos
// ==========================================================================
searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const searchTerm = searchInput.value.trim();
    if (searchTerm === '') return;
    fetchPokemon(searchTerm);
    searchInput.value = '';
});

nextBtn.addEventListener('click', goToNext);
prevBtn.addEventListener('click', goToPrevious);

shinyToggle.addEventListener('change', function () {
    if (!currentPokemon) return;
    isShowingShiny = shinyToggle.checked;
    pokemonImage.src = isShowingShiny
        ? currentPokemon.sprites.front_shiny
        : currentPokemon.sprites.front_default;
});

soundBtn.addEventListener('click', function () {
    if (!pokemonCry.src) return;
    pokemonCry.currentTime = 0; // Reinicia el sonido si se hace clic varias veces seguidas
    pokemonCry.play();
});

// ==========================================================================
// Carga inicial
// ==========================================================================
fetchPokemon(currentId);
