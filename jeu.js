/* Le départ : avec un code dans l'adresse on est un portable, sinon on est l'ordinateur. */
{const code=location.hash.slice(1).toLowerCase().replace(/[^a-z0-9]/g,'');code?manette(code):hote()}
