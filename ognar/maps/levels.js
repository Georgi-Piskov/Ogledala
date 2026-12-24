/* Нивата на храма, по ред на зареждане. Ново място: maps/<id>.js и името тук.
   hub.js е първи: в него са AREAS, GAMES и ден/вечер. След него е общата част (ognar_common.js) и хората (ognar_people.js);
   ou_common.js е общото за външните места (хората им и теренът). Местата идват след тях — първо вътрешните, после външните — и се правят с ogPlace — виж zalata-na-ognar.md, „Как се прави ново място“. */
window.LEVELS=['hub', 'ognar_common', 'ognar_people', 'ou_common', 'hall', 'kitchen', 'mead', 'armory', 'sleep', 'kids', 'names', 'bath', 'hearth', 'gate', 'yard', 'ring', 'field', 'cliff', 'water', 'pens', 'mound'];
