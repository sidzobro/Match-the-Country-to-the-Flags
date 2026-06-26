        const url = `https://www.cs.kent.ac.uk/people/staff/yh/api/country-data/countries/regions/`;
        let selectedCard = null;
        let matches = 0;

        $.ajax({
            url: url,
            method: 'GET',
            dataType: 'json',
            success: function (regions) {
                console.log(regions);

                regions.forEach(region => {
                    const radioButton = `
                <input type="radio" id="${region.toLowerCase()}" name="region" value="${region}">
                <label for="${region.toLowerCase()}">${region}</label>
            `;
                    $('#region-options').append(radioButton);
                });
                //The block of code above follows a format which one must follow to extract a json datatype using ajax.
                //In this whatever name it says at the end would be used as a function.
                $('input[name="region"]').on('change', function () {
                    const selectedRegion = $(this).val();
                    const selectedGridSize = $('input[name="gridSize"]:checked').val();
                    $('.grid-options').removeClass('hidden');
                    //This checks what region has been selected and then proceeds to show the "hidden-class" which would be the grid buttons only after a region is selected.

                    if (selectedGridSize) {
                        fetchCountries(selectedRegion);
                    }
                });

                $('input[name="gridSize"]').on('change', function () {
                    const selectedRegion = $('input[name="region"]:checked').val();
                    const selectedGridSize = $(this).val();
                    if (selectedRegion && selectedGridSize) {
                        fetchCountries(selectedRegion);
                    }
                });
            },
            error: function (err) {
                console.error("Error fetching regions:", err);
            }
        });
        //This bit of the code below is a format that one must follow to extract an api to further use it for anything.
        //It is a json datatype and we used Ajax to extract the data.
        function fetchCountries(region) {
            const regUrl = `https://www.cs.kent.ac.uk/people/staff/yh/api/country-data/countries/region/${region}`;

            $.ajax({
                url: regUrl,
                method: 'GET',
                dataType: 'json',
                success: function (countries) {
                    console.log(countries);
                    //used console.log to see if the data was being extracted properly.
                    const gridSize = $('input[name="gridSize"]:checked').val();
                    const cardCount = gridSize === '4x4' ? 8 : 4;

                    const selectedCountries = countries.sort(() => 0.5 - Math.random()).slice(0, cardCount);
                    const cards = [];
                    //Here we select the grid size and check what has been selected then we make an array for the cards to be put out
                    selectedCountries.forEach((data) => {
                        cards.push({
                            type: 'flag',
                            country: data.name,
                            flag: data.flag,
                            capital: data.capital
                        });
                        cards.push({
                            type: 'description',
                            country: data.name,
                            flag: data.flag,
                            capital: data.capital
                        });
                    });
                    //This bit uses the extracted data and then pushes it out for the users to see it, in my case would be the flag and its descriptions.
                    cards.sort(() => 0.5 - Math.random());
                    $('#game-board').empty().css({
                        'display': 'grid',
                        'grid-template-columns': `repeat(4, 1fr)`,
                        'gap': '15px'
                    });
                    //This bit is important as it sorts out the cards randomly because the users are the one that are going to be matching the flag.
                    //Not having it randomly put out gives an obvious answer to the user and does not help with the user interaction.

                    cards.forEach((card) => {
                        let cardHTML;

                        if (card.type === 'flag') {
                            cardHTML = `
                        <div class="card" data-type="${card.type}" data-country="${card.country}">
                            <img src="${card.flag}" alt="Flag of ${card.country}" class="flag">
                        </div>
                    `;
                        } else {
                            cardHTML = `
                        <div class="card" data-type="${card.type}" data-country="${card.country}">
                            <div class="description-box">
                                <p class="country-name">${card.country}</p>
                                <p class="capital">Capital: ${card.capital}</p>
                            </div>
                        </div>
                    `;
                        }
                        // This block of the program fetches the data passed on by the codes above and displays the Flags and its Descriptions to the user.
                        //The if/else logic simply gives the users the correct display whether it is the flag or the descripition.
                        $('#game-board').append(cardHTML);
                    });
                    $('#show-answer').insertAfter('#game-board').removeClass('hidden');
                    //This is to make sure that the "Show answer" button only appears after the game begins, mainly because it has no reason to be shown before its started.

                    $('.card').on('click', function () {
                        const country = $(this).attr('data-country');
                        const type = $(this).attr('data-type');

                        if (selectedCard === null) {
                            $(this).css('border', '2px solid orange');
                            selectedCard = { country, type };
                        } else {
                            const prevCountry = selectedCard.country;
                            const prevType = selectedCard.type;

                            //This bit is to check if the value are null/incorrect, if it is then it will have the orange border and if not then it proceeds to the next logic provided below.
                            // We then make two new variables which will be used with the logic below.
                            $(`[data-country="${prevCountry}"][data-type="${prevType}"]`).css('border', '');

                            if (prevCountry === country && prevType !== type) {
                                $(this).css('border', '2px solid green');
                                $(`[data-country="${country}"][data-type="${prevType}"]`).css('border', '2px solid green');
                                $(`[data-country="${country}"][data-type="${prevType}"]`).off('click');
                                $(this).off('click');
                                matches++;
                                updateMatchCounter(matches);

                                //This lets the user know that they have made the correct match as the border of the boxes will turn green.
                            } else {
                                $(this).css('border', '2px solid red');
                                $(`[data-country="${prevCountry}"][data-type="${prevType}"]`).css('border', '2px solid red');
                                setTimeout(() => {
                                    $(this).css('border', '');
                                    $(`[data-country="${prevCountry}"][data-type="${prevType}"]`).css('border', '');
                                }, 500);
                                //This bit is to let the user know that the matches they made were wrong as it will give them a red border for 500 ms to which they can try again.
                            }
                            selectedCard = null;
                        }
                        const totalMatches = $('input[name="gridSize"]:checked').val() === '4x4' ? 8 : 4;
                        if (matches === totalMatches) {
                            $('#congrats-message')
                                .text("Congratulations! You've matched all the cards.")
                                .show();
                            setTimeout(() => {
                                resetGame();
                                $('#congrats-message').hide();
                            }, 4000);
                            // This "Congratulations" message gets triggered after the user has successfully matched all the flags to their description.
                            //It gives the users 4000 ms to after which the game refreshes and takes them to the intital main page where they can resstart the game again.

                        }
                    });

                    $('#show-answer').on('click', function () {
                        $('#answer-container').empty().removeClass('hidden');

                        selectedCountries.forEach((country) => {
                            const answerHTML = `
                        <div class="answer-box">
                            <img src="${country.flag}" alt="Flag of ${country.name}">
                            <div class="answer-text">
                                <p class="country-name">${country.name}</p>
                                <p class="capital">Capital: ${country.capital}</p>
                            </div>
                        </div>
                    `;
                            $('#answer-container').append(answerHTML);
                        });
                    });
                },
                // This part of the coding is linked to the "Show answer" button which reveals the answers of which Flag belongs to which Country.

                error: function (err) {
                    console.error("Error fetching countries:", err);
                }
            });
        }
        function resetGame() {
            $('input[name="region"]').prop('checked', false);
            $('input[name="gridSize"]').prop('checked', false);
            $('#game-board').empty();
            $('#answer-container').empty().addClass('hidden');
            $('#show-answer').addClass('hidden');
            matches = 0;
            updateMatchCounter(matches);
        }
        // After the user is given certain time with the "congrats" message, it then activates this function which checkes all the conditions which then after it resets the game to the main page.
        function updateMatchCounter(count) {
            $('#match-counter').text(`Matches found: ${count}`);
        }