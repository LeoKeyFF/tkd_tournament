let competitor1id = 0
let competitor1name = ''
let competitor2id = 0
let competitor2name = ''
let match_id = 0

let choosen_categories = []
let choosen_competitors = []

let sort_categories_by = 'index'

function doYangsContent(ids, names){
    $('#doyangs_list').empty();
    for (let i = 0; i < ids.length; i++){
        const doyangButton = $('<table>', {
            class: 'button-secondary doyang-button secondary-clickable table-row'
        }).on('click', function() {
            $(this).toggleClass('active');
            current_doyang = ids[i];
            updateCategories(function(){
                showPage(1);
            });
        });
        const tr = $('<tr>', {
        });
        const td1 = $('<td>', {
            colspan: 6,
            class: 'table-row-name',
            style: 'white-space: nowrap; overflow: hidden; text-overflow: ellipsis;',
        });
        const td2 = $('<td>', {
            class: 'table-row-del'
        });
        const delButton = $('<button>',{
            class: 'button-primary primary-clickable del-button',
            text: '🗑️'
        }).on('click', function(){
            event.stopPropagation();
            deleteDoYang(ids[i]);
        })
        td1.append(names[i])
        tr.append(td1)
        if (currentPath === '/admin'){
            td2.append(delButton)
            tr.append(td2)
        }
        doyangButton.append(tr)
        // $('#categories_list').append(doyangButton);
        $('#doyangs_list').append(doyangButton);
    }
}

function categoriesContent(categories, doyangs_list){
    $('#categories_list').empty();
    if (sort_categories_by == 'index'){
        categories = categories.sort((a, b) => a.index - b.index)
    }
    for (let category of categories){
        if (category.doyang == current_doyang){
            const categoryButton = $('<table>', {
                class: 'button-secondary category-button secondary-clickable table-row'
            }).on('click', function() {
                $(this).toggleClass('active');
                current_category = category.id;
                updateMatches()
                updateCompetitors(function() {
                    showPage(2)
                });
            });
            if (category.is_finished == 1){
                categoryButton.addClass('is-finished')
            }

            const tr = $('<tr>', {
            });
            const td1 = $('<td>', {
                colspan: 5,
                class: 'table-row-name',
                style: 'white-space: nowrap; overflow: hidden; text-overflow: ellipsis;',
            });
            const td2 = $('<td>', {
                class: 'table-row-amount'
            });
            const td3 = $('<td>', {
                class: 'table-row-del'
            });
            const delButton = $('<button>',{
                class: 'button-primary primary-clickable del-button',
                text: '🗑️'
            }).on('click', function(){
                event.stopPropagation();
                deleteDoYangFromCategory(category.id);
            })
            td1.append(category.name)
            tr.append(td1)
            if (currentPath === '/admin' || currentPath === '/pj'){
                td2.append(category.competitor_amount)
                td3.append(delButton)

                tr.append(td2)
                tr.append(td3)
            }
            categoryButton.append(tr)
            $('#categories_list').append(categoryButton);
        }
    }

    if (currentPath != '/pj') {
        for (let doyang of doyangs_list){
            if (doyang[0] == current_doyang && !$('#path_card_doyang').length){
                const pathDoyang = $('<button>', {
                    class: 'button-primary primary-clickable cardpath',
                    text: doyang[1],
                    id: 'path_card_doyang',
                    title: doyang[1]
                }).on('click', function(){
                    showPage(0)
                });
                $('#path').append(pathDoyang);

                break
            }
        };
    }
}

function competitorsContent(ids, names, clubs, categories, categories_list){
    $('#competitors_list').empty();
    for (let i = 0; i < ids.length; i++){
        if (categories[i] == current_category){
            const competitorDiv = $('<div>', {
                class: 'button-secondary competitor-div',
                text: names[i] + ' | ' + '(' + clubs[i] + ')'
            });
            $('#competitors_list').append(competitorDiv);
        }
    }
    for (let category of categories_list){
        if (category[0] == current_category && !$('#path_card_category').length){
            const pathCategory = $('<button>', {
                class: 'button-primary primary-clickable cardpath',
                text: category[1],
                id: 'path_card_category',
                title: category[1]
            }).on('click', function(){
                showPage(1)
            });
            $('#path').append(pathCategory);

            break
        }
    };
}

function showPage(page){
    current_page = page
    if (page == 0){
        $("#doyangs").css("display", "block");
        $("#categories").css("display", "none");
        $("#competitors").css("display", "none");
        $("#add_categories").css("display", "none");
        $("#add_competitors").css("display", "none");
        $("#path").css("display", "");

        $("#path_card_doyang").remove();
        $('#path_card_category').remove();

        current_doyang = 0;
        current_category = 0;
    }
    else if (page == 1) {
        $("#doyangs").css("display", "none");
        $("#categories").css("display", "block");
        $("#competitors").css("display", "none");
        $("#add_categories").css("display", "none");
        $("#add_competitors").css("display", "none");
        $("#path").css("display", "");

        $('#path_card_category').remove();

        current_category = 0;
        updateCategories(function(){});
    }
    else if (page == 2){
        $("#doyangs").css("display", "none");
        $("#categories").css("display", "none");
        $("#competitors").css("display", "block");
        $("#add_categories").css("display", "none");
        $("#add_competitors").css("display", "none");
        $("#path").css("display", "");

        choosen_competitors = [];
        $("#search_competitor").val("")
    }
    else if (page == 3){
        choosen_categories = [];
        $("#search_category").val("")

        $("#doyangs").css("display", "none");
        $("#categories").css("display", "none");
        $("#competitors").css("display", "none");
        $("#add_categories").css("display", "block");
        $("#add_competitors").css("display", "none");
        $("#path").css("display", "none");
    }
    else {
        choosen_competitors = [];
        $("#search_competitor").val("")

        $("#doyangs").css("display", "none");
        $("#categories").css("display", "none");
        $("#competitors").css("display", "none");
        $("#add_categories").css("display", "none");
        $("#add_competitors").css("display", "block");
        $("#path").css("display", "none");
    }
}

function backPage(){
    if (currentPath == '/pj' && current_page <= 1) {
        return
    }
    if (current_page > 0){
        showPage(current_page - 1)
    }
}

function drawGrid(matches, rounds){
    const table = $('<table>', {
        id: 'grid_table',
        class: 'grid-table'
    });
    const thead = $('<thead>');
    const headerRow = $('<tr>');

    for (const round of rounds){
        th = $('<th>');
        if (round != 1){
            divHead =  $('<div>',{
                class: 'round-header',
                text: "1/" + round + " Финала"
            });
        } else {
            divHead =  $('<div>',{
                class: 'round-header',
                text: "Финал"
            });
        }

        th.append(divHead)
        headerRow.append(th);
    };
    thead.append(headerRow);
    table.append(thead);

    const tbody = $('<tbody>');
    
    for (let i = 0; i < rounds[0]; i++){
        const tr = $('<tr>');
        for (let match of matches){
            if (match.rowIndex == i){
                const td = $('<td>', {
                    rowspan: rounds[0]/match.round
                });
                const divCompetitorBox = $('<div>',{
                    class: 'competitor-box'
                }); 
                if (match.competitor1id != 0 && match.competitor1id != null 
                    && match.competitor2id != 0 && match.competitor2id != null 
                    && (currentPath === '/admin' || currentPath === '/pj')){
                    if (match.winner == null){
                        divCompetitorBox.on('click', function() {
                            competitor1id = match.competitor1id;
                            competitor1name = match.competitor1name;
                            competitor2id = match.competitor2id;
                            competitor2name = match.competitor2name;
                            match_id = match.matchId;
                            openChooseWinner();
                        })                    
                    }
                    else {
                        divCompetitorBox.on('click', function() {
                            match_id = match.matchId;
                            openCancelWinner();
                        })   
                    }
                }
            
                const divRow1 = $('<div>',{
                    class: 'competitor-name',
                    text: match.competitor1name
                });
                const divRow2 = $('<div>',{
                    class: 'competitor-name',
                    text: match.competitor2name
                });

                if(match.competitor1id == match.winner){
                    divRow1.toggleClass('competitor-name-winner')
                }
                if(match.competitor2id == match.winner){
                    divRow2.toggleClass('competitor-name-winner')
                }

                divCompetitorBox.append(divRow1)
                divCompetitorBox.append($('<hr>'))
                divCompetitorBox.append(divRow2)

                td.append(divCompetitorBox);
                tr.append(td);
            }
        }
        tbody.append(tr);
    }  
    table.append(tbody);
    $("#grid_div").append(table);
}

function openChooseWinner(){
    const dialog = $("#chooseWinner")[0];
    $("#dialogCompetitor1").text(competitor1name);
    $("#dialogCompetitor2").text(competitor2name);
    dialog.addEventListener('click', function (e) {
        if (e.target === this) {
            this.close();
        }
    });
    dialog.showModal(); 
}

function closeChooseWinner(w){
    const dialog = $("#chooseWinner")[0];
    dialog.close();
    let winner
    if (w == 0)
        winner = competitor1id
    else
        winner = competitor2id;

    const dataToSend = { 
        winner: winner,
        match_id: match_id
    };

    $.ajax({
        type: "POST",
        url: '/api/set_winner',
        contentType: 'application/json; charset=utf-8',
        data: JSON.stringify(dataToSend),
        dataType: 'json',
        success: function (response, status, jqXHR) {
            // updateMatches()
        },
        error: function (jqXHR, textStatus, errorThrown) {
            // Error handling
        },
        complete: function (jqXHR, textStatus) {
            updateMatches()
        }
    });
}

function openCancelWinner(){
    const dialog = $("#cancelWinner")[0];
    dialog.addEventListener('click', function (e) {
        if (e.target === this) {
            this.close();
        }
    });
    dialog.showModal(); 
}

function cancelWinner(){
    if (confirm('Отмена победы может отменить другие матчи')) {
        const dialog = $("#cancelWinner")[0];
        dialog.close();

        const dataToSend = { 
            match_id: match_id
        };
        $.ajax({
            type: "POST",
            url: '/api/cancel_winner',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify(dataToSend),
            dataType: 'json',
            success: function (response, status, jqXHR) {
                // updateMatches()
            },
            error: function (jqXHR, textStatus, errorThrown) {
                // Error handling
            },
            complete: function (jqXHR, textStatus) {
                updateMatches()
            }
        }); 

    }
    else {
        closeCancelWinner()
    }
}

function closeCancelWinner(){
    const dialog = $("#cancelWinner")[0];
    dialog.close();
}

function openAllCategories(){
    updateCategories(function(){
        showPage(3);
    });
}

function allCategories(categories){
    $('#categories_list_all').empty();
    for (let category of categories){
        category_search = $("#search_category").val() ?? '';
        console.log(category_search)
        if (category.name.toLowerCase().includes(category_search.toLowerCase())){
            // const categoryButton = $('<button>', {
            //     class: 'button-primary category-button',
            //     text: category.name
            // });

            const categoryButton = $('<table>', {
                class: 'button-primary category-button table-row'
            });

            const tr = $('<tr>', {
            });
            const td1 = $('<td>', {
                colspan: 5,
                class: 'table-row-name',
                style: 'white-space: nowrap; overflow: hidden; text-overflow: ellipsis;',
            });
            const td2 = $('<td>', {
                class: 'table-row-amount'
            });

            td1.append(category.name)
            tr.append(td1)
            td2.append(category.competitor_amount)
            tr.append(td2)
            categoryButton.append(tr)



            if (category.doyang == 0){
                categoryButton.addClass('button-primary')
                categoryButton.addClass('primary-clickable')
                categoryButton.removeClass('button-secondary')

                categoryButton.on('click', function() {
                    if (choosen_categories.includes(category.id)){
                        choosen_categories = choosen_categories.filter(item => item !== category.id);
                    }
                    else {
                        choosen_categories.push(category.id);
                    }
                    allCategories(categories)
                })
            }
            else {
                categoryButton.removeClass('button-primary')
                categoryButton.removeClass('primary-clickable')
                categoryButton.addClass('button-secondary')

            }

            if (choosen_categories.includes(category.id)){
                categoryButton.addClass('chosen')
                categoryButton.removeClass('primary-clickable')
            }
            else {
                categoryButton.removeClass('chosen')
                if (category.doyang == 0){
                    categoryButton.addClass('primary-clickable')
                }
            }
            $('#categories_list_all').append(categoryButton);
        }
    }
    
}

function openAllCompetitors(){
    updateCompetitors(function(){
        showPage(4);
    }, 1);
}

function allCompetitors(ids, names, categories){
    $('#competitors_list_all').empty();
    console.log(current_category)
    for (let i = 0; i < ids.length; i++){
        competitor_search = $("#search_competitor").val() ?? '';
        console.log(competitor_search)
        if (names[i].toLowerCase().includes(competitor_search.toLowerCase())){
            const competitorDiv = $('<button>', {
                class: 'button-secondary competitor-div',
                text: names[i]
            });
            // if (current_category != categories[i]){
                competitorDiv.addClass('button-primary')
                competitorDiv.addClass('primary-clickable')
                competitorDiv.removeClass('button-secondary')

                competitorDiv.on('click', function() {
                    if (choosen_competitors.includes(ids[i])){
                        choosen_competitors = choosen_competitors.filter(item => item !== ids[i]);
                    }
                    else {
                        choosen_competitors.push(ids[i]);
                    }
                    allCompetitors(ids, names, categories)
                })
            // }
            // else {
            //     competitorDiv.removeClass('button-primary')
            //     competitorDiv.removeClass('primary-clickable')
            //     competitorDiv.addClass('button-secondary')

            // }

            if (choosen_competitors.includes(ids[i])){
                competitorDiv.addClass('chosen')
                competitorDiv.removeClass('primary-clickable')
            }
            else {
                competitorDiv.removeClass('chosen')
                if (current_category != categories[i]){
                    competitorDiv.addClass('primary-clickable')
                }
            }
            $('#competitors_list_all').append(competitorDiv);
        }
    }
}