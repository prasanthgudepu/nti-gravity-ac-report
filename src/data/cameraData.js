export const CAMERA_DATA = [
    // ARRI
    { model: 'ARRI Alexa 35', coc: 0.019, format: 'S35' },
    { model: 'ARRI Alexa Mini LF', coc: 0.029, format: 'LF' },
    { model: 'ARRI Alexa Mini', coc: 0.019, format: 'S35' },
    { model: 'ARRI Alexa LF', coc: 0.029, format: 'LF' },
    { model: 'ARRI Alexa 65', coc: 0.045, format: '65mm' },
    { model: 'ARRI Amira', coc: 0.019, format: 'S35' },

    // RED
    { model: 'RED V-Raptor [X]', coc: 0.030, format: 'VV' },
    { model: 'RED V-Raptor', coc: 0.030, format: 'VV' },
    { model: 'RED Komodo-X', coc: 0.019, format: 'S35' },
    { model: 'RED Komodo', coc: 0.019, format: 'S35' },
    { model: 'RED Monstro 8K VV', coc: 0.030, format: 'VV' },
    { model: 'RED Helium 8K S35', coc: 0.019, format: 'S35' },
    { model: 'RED Gemini 5K', coc: 0.019, format: 'S35' },

    // SONY
    { model: 'Sony Venice 2', coc: 0.030, format: 'FF' },
    { model: 'Sony Venice', coc: 0.030, format: 'FF' },
    { model: 'Sony Burano', coc: 0.030, format: 'FF' },
    { model: 'Sony FX9', coc: 0.030, format: 'FF' },
    { model: 'Sony FX6', coc: 0.030, format: 'FF' },
    { model: 'Sony FX3', coc: 0.030, format: 'FF' },

    // CANON
    { model: 'Canon C500 MkII', coc: 0.029, format: 'FF' },
    { model: 'Canon C300 MkIII', coc: 0.019, format: 'S35' },
    { model: 'Canon C70', coc: 0.019, format: 'S35' },

    // BLACKMAGIC
    { model: 'Blackmagic URSA Cine 12K', coc: 0.030, format: 'LF' }, // Assuming LF/VV sensor size for 12K
    { model: 'Blackmagic Pyxis 6K', coc: 0.030, format: 'FF' },
    { model: 'Blackmagic Pocket 6K', coc: 0.019, format: 'S35' },

    // FILM
    { model: 'Arricam LT', coc: 0.019, format: 'S35' },
    { model: 'Arricam ST', coc: 0.019, format: 'S35' },
    { model: 'Arriflex 435', coc: 0.019, format: 'S35' },
    { model: 'Arriflex 416', coc: 0.011, format: 'S16' },
    { model: 'Arriflex SR3', coc: 0.011, format: 'S16' },
    { model: 'Panaflex Millennium XL2', coc: 0.019, format: 'S35' },
    { model: 'Aaton XTR Prod', coc: 0.011, format: 'S16' }
];

export const CAMERA_MODELS = CAMERA_DATA.map(c => c.model);
