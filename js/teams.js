// Detailed players roster, active formations, and tactical ratings for Senegal and France
export const teams = {
  home: {
    id: "home",
    name: "Sénégal",
    shortName: "SEN",
    crest: "https://flagcdn.com/w160/sn.png",
    flag: "https://flagcdn.com/w320/sn.png",
    primaryColor: "#00C853", // Senegal Green
    secondaryColor: "#FFCA28", // Gold
    formation: "4-3-3", // Default formation
    tactics: {
      attack: 81,
      midfield: 79,
      defense: 83,
      speed: 85,
      goalkeeping: 82,
      momentumBonus: 1.15
    },
    players: [
      // Starters (11)
      { number: 16, name: "É. Mendy", position: "Gardien", rating: 82, stats: { speed: 50, passing: 68, defense: 83, shooting: 12 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/2021_FIFA_Club_World_Cup_Final_-_30.jpg/330px-2021_FIFA_Club_World_Cup_Final_-_30.jpg" },
      { number: 3, name: "K. Koulibaly", position: "Défenseur", rating: 84, stats: { speed: 72, passing: 65, defense: 86, shooting: 45 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/5/51/FC_Salzburg_gegen_SSC_Napoli_%28Championsleague_3._Runde_23._Oktober_2019%29_39_-_Koulibaly_%28cropped%29.jpg" },
      { number: 21, name: "M. Niakhaté", position: "Défenseur", rating: 79, stats: { speed: 75, passing: 68, defense: 80, shooting: 42 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Moussa_Niakhat%C3%A9_2021.jpg/330px-Moussa_Niakhat%C3%A9_2021.jpg" },
      { number: 2, name: "I. Jakobs", position: "Défenseur", rating: 77, stats: { speed: 80, passing: 72, defense: 75, shooting: 48 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Ismail_Jakobs_2021.jpg/330px-Ismail_Jakobs_2021.jpg" },
      { number: 24, name: "E. H. Diouf", position: "Défenseur", rating: 76, stats: { speed: 82, passing: 70, defense: 74, shooting: 50 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/El_Hadji_Malick_Diouf_2023.jpg/330px-El_Hadji_Malick_Diouf_2023.jpg" },
      { number: 5, name: "I. Gueye", position: "Milieu", rating: 79, stats: { speed: 73, passing: 78, defense: 81, shooting: 64 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/a/ac/Idrissa_Gueye_%28cropped%29.jpg" },
      { number: 26, name: "P. Gueye", position: "Milieu", rating: 77, stats: { speed: 71, passing: 75, defense: 76, shooting: 60 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Pape_Gueye_Le_Havre_AC_2019.jpg/330px-Pape_Gueye_Le_Havre_AC_2019.jpg" },
      { number: 29, name: "P. M. Sarr", position: "Milieu", rating: 78, stats: { speed: 76, passing: 74, defense: 72, shooting: 62 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Pape_Matar_Sarr_2023.jpg/330px-Pape_Matar_Sarr_2023.jpg" },
      { number: 18, name: "I. Sarr", position: "Attaquant", rating: 80, stats: { speed: 89, passing: 73, defense: 38, shooting: 78 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Ismaila_Sarr_2022.jpg/330px-Ismaila_Sarr_2022.jpg" },
      { number: 10, name: "S. Mané (C)", position: "Attaquant", rating: 86, stats: { speed: 88, passing: 81, defense: 44, shooting: 85 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Sadio_Mane_Al-Nassr.jpg/330px-Sadio_Mane_Al-Nassr.jpg" },
      { number: 15, name: "K. Diatta", position: "Attaquant", rating: 76, stats: { speed: 86, passing: 72, defense: 54, shooting: 70 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Krépin_Diatta_2019.jpg/330px-Krépin_Diatta_2019.jpg" },
      
      // Bench Substitutes (8)
      { number: 1, name: "M. Diaw", position: "Gardien", rating: 75, stats: { speed: 48, passing: 65, defense: 76, shooting: 11 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Mory_Diaw_2023.jpg/330px-Mory_Diaw_2023.jpg" },
      { number: 23, name: "Y. Diouf", position: "Gardien", rating: 72, stats: { speed: 46, passing: 60, defense: 73, shooting: 10 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Yehvann_Diouf_2023.jpg/330px-Yehvann_Diouf_2023.jpg" },
      { number: 4, name: "A. Seck", position: "Défenseur", rating: 74, stats: { speed: 68, passing: 62, defense: 76, shooting: 38 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Abdoulaye_Seck_2022.jpg/330px-Abdoulaye_Seck_2022.jpg" },
      { number: 22, name: "A. Mendy", position: "Défenseur", rating: 73, stats: { speed: 70, passing: 64, defense: 74, shooting: 40 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Antoine_Mendy_2023.jpg/330px-Antoine_Mendy_2023.jpg" },
      { number: 25, name: "M. Sarr", position: "Défenseur", rating: 71, stats: { speed: 74, passing: 66, defense: 72, shooting: 36 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Mamadou_Sarr_2023.jpg/330px-Mamadou_Sarr_2023.jpg" },
      { number: 6, name: "L. Camara", position: "Milieu", rating: 75, stats: { speed: 78, passing: 73, defense: 68, shooting: 58 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Lamine_Camara_2023.jpg/330px-Lamine_Camara_2023.jpg" },
      { number: 14, name: "P. Ciss", position: "Milieu", rating: 74, stats: { speed: 72, passing: 71, defense: 70, shooting: 56 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Path%C3%A9_Ciss_2023.jpg/330px-Path%C3%A9_Ciss_2023.jpg" },
      { number: 19, name: "B. Ndiaye", position: "Attaquant", rating: 77, stats: { speed: 84, passing: 68, defense: 36, shooting: 74 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Bara_Sapoko_Ndiaye_2024.jpg/330px-Bara_Sapoko_Ndiaye_2024.jpg" }
    ]
  },
  away: {
    id: "away",
    name: "France",
    shortName: "FRA",
    crest: "https://flagcdn.com/w160/fr.png",
    flag: "https://flagcdn.com/w320/fr.png",
    primaryColor: "#2962FF", // France Blue
    secondaryColor: "#FFCA28", // Gold
    formation: "4-3-3", // Default formation
    tactics: {
      attack: 87,
      midfield: 85,
      defense: 84,
      speed: 84,
      goalkeeping: 85,
      momentumBonus: 1.08
    },
    players: [
      // Starters (11)
      { number: 16, name: "M. Maignan", position: "Gardien", rating: 86, stats: { speed: 55, passing: 78, defense: 87, shooting: 15 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Mike_Maignan_2022_Salzburg_vs_AC_Milan_2022-09-06.jpg/330px-Mike_Maignan_2022_Salzburg_vs_AC_Milan_2022-09-06.jpg" },
      { number: 21, name: "T. Hernandez", position: "Défenseur", rating: 84, stats: { speed: 92, passing: 81, defense: 79, shooting: 71 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/FC_Salzburg_vs._AC_Mailand_%28UEFA_Championsleague_2022-09-06%29_Th%C3%A9o_Hernandez.jpg/330px-FC_Salzburg_vs._AC_Mailand_%28UEFA_Championsleague_2022-09-06%29_Th%C3%A9o_Hernandez.jpg" },
      { number: 5, name: "D. Upamecano", position: "Défenseur", rating: 83, stats: { speed: 81, passing: 71, defense: 83, shooting: 40 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Dayot_Upamecano_2020.jpg/330px-Dayot_Upamecano_2020.jpg" },
      { number: 2, name: "W. Saliba", position: "Défenseur", rating: 85, stats: { speed: 82, passing: 78, defense: 87, shooting: 40 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/1_william_saliba_arsenal_2025_%28cropped%29.jpg/330px-1_william_saliba_arsenal_2025_%28cropped%29.jpg" },
      { number: 23, name: "J. Koundé", position: "Défenseur", rating: 83, stats: { speed: 81, passing: 79, defense: 84, shooting: 50 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Jules_Kound%C3%A9_2020.jpg/330px-Jules_Kound%C3%A9_2020.jpg" },
      { number: 8, name: "A. Tchouaméni", position: "Milieu", rating: 84, stats: { speed: 74, passing: 81, defense: 82, shooting: 72 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/0/0f/2025_04_26_Final_de_la_Copa_del_Rey_-_Aur%C3%A9lien_Tchouam%C3%A9ni.jpg" },
      { number: 14, name: "N. Kanté", position: "Milieu", rating: 82, stats: { speed: 75, passing: 79, defense: 85, shooting: 65 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/N%27Golo_Kant%C3%A9_2023.jpg/330px-N%27Golo_Kant%C3%A9_2023.jpg" },
      { number: 17, name: "W. Zaïre-Emery", position: "Milieu", rating: 80, stats: { speed: 76, passing: 78, defense: 75, shooting: 68 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Warren_Za%C3%AFre-Emery_2023.jpg/330px-Warren_Za%C3%AFre-Emery_2023.jpg" },
      { number: 10, name: "K. Mbappé (C)", position: "Attaquant", rating: 91, stats: { speed: 97, passing: 84, defense: 39, shooting: 90 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Picture_with_Mbapp%C3%A9_%28cropped_and_rotated%29.jpg/330px-Picture_with_Mbapp%C3%A9_%28cropped_and_rotated%29.jpg" },
      { number: 7, name: "O. Dembélé", position: "Attaquant", rating: 84, stats: { speed: 95, passing: 76, defense: 36, shooting: 78 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Ousmane_Demb%C3%A9l%C3%A9_2023.jpg/330px-Ousmane_Demb%C3%A9l%C3%A9_2023.jpg" },
      { number: 11, name: "M. Thuram", position: "Attaquant", rating: 83, stats: { speed: 88, passing: 74, defense: 40, shooting: 80 }, starting: true, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Marcus_Thuram_2023.jpg/330px-Marcus_Thuram_2023.jpg" },
      
      // Bench Substitutes (8)
      { number: 1, name: "B. Samba", position: "Gardien", rating: 80, stats: { speed: 52, passing: 70, defense: 81, shooting: 13 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Brice_Samba_2023.jpg/330px-Brice_Samba_2023.jpg" },
      { number: 30, name: "R. Risser", position: "Gardien", rating: 76, stats: { speed: 50, passing: 66, defense: 77, shooting: 12 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Robin_Risser_2023.jpg/330px-Robin_Risser_2023.jpg" },
      { number: 3, name: "M. Gusto", position: "Défenseur", rating: 79, stats: { speed: 85, passing: 73, defense: 76, shooting: 45 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Malo_Gusto_2023.jpg/330px-Malo_Gusto_2023.jpg" },
      { number: 22, name: "L. Digne", position: "Défenseur", rating: 80, stats: { speed: 78, passing: 75, defense: 78, shooting: 48 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Lucas_Digne_2023.jpg/330px-Lucas_Digne_2023.jpg" },
      { number: 4, name: "I. Konaté", position: "Défenseur", rating: 82, stats: { speed: 78, passing: 68, defense: 83, shooting: 38 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Ibrahima_Konat%C3%A9_in_2021.jpg/330px-Ibrahima_Konat%C3%A9_in_2021.jpg" },
      { number: 26, name: "L. Hernandez", position: "Défenseur", rating: 81, stats: { speed: 84, passing: 76, defense: 77, shooting: 50 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Lucas_Hernandez_2023.jpg/330px-Lucas_Hernandez_2023.jpg" },
      { number: 18, name: "M. Lacroix", position: "Défenseur", rating: 77, stats: { speed: 80, passing: 70, defense: 75, shooting: 42 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Maxence_Lacroix_2023.jpg/330px-Maxence_Lacroix_2023.jpg" },
      { number: 6, name: "M. Koné", position: "Milieu", rating: 79, stats: { speed: 77, passing: 76, defense: 76, shooting: 66 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Manu_Kon%C3%A9_2023.jpg/330px-Manu_Kon%C3%A9_2023.jpg" },
      { number: 13, name: "A. Rabiot", position: "Milieu", rating: 81, stats: { speed: 76, passing: 80, defense: 78, shooting: 73 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Rabiot_asse_om_2425.png/330px-Rabiot_asse_om_2425.png" },
      { number: 12, name: "M. Olise", position: "Attaquant", rating: 82, stats: { speed: 87, passing: 77, defense: 38, shooting: 79 }, starting: false, avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Michael_Olise_2023.jpg/330px-Michael_Olise_2023.jpg" }
    ]
  }
};
