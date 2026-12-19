// 3 world cuisines x 10 seeds, adapted for Indian kitchens.
export const WORLD = {
  mediterranean: {
    pack_id: 'recipes-mediterranean', region: 'mediterranean', cuisine: 'mediterranean',
    seeds: [
      ['md-greek-salad', ['Greek Salad', 'গ্রিক সালাদ', 'ग्रीक सलाद'], 'salad', 'salad', 15, 2, 'cucumber tomato onion olives feta lemon', {}],
      ['md-lentil-soup', ['Mediterranean Lentil Soup', 'মেডিটেরেনিয়ান ডাল স্যুপ', 'भूमध्यसागरीय दाल सूप'], 'main', 'dal', 35, 1, 'masoor carrot tomato onion oliveoil', {}],
      ['md-chickpea-stew', ['Chickpea Stew', 'ছোলার স্টু', 'छोले का स्टू'], 'main', 'curry', 35, 1, 'chickpea tomato onion capsicum oliveoil', {}],
      ['md-baked-fish', ['Baked Fish with Tomato', 'টমেটো দিয়ে বেকড মাছ', 'टमाटर के साथ बेक्ड मछली'], 'main', 'grill', 35, 2, 'fish tomato lemon olives oliveoil', {}],
      ['md-spanakopita', ['Spinach and Feta Pie', 'পালং শাক ও ফেটা পাই', 'पालक और फेटा पाई'], 'snack', 'snack', 45, 2, 'spinach feta atta onion', {}],
      ['md-panzanella', ['Tomato Bread Salad', 'টমেটো ব্রেড সালাদ', 'टमाटर ब्रेड सलाद'], 'salad', 'salad', 15, 1, 'bread tomato cucumber oliveoil lemon', {}],
      ['md-lemon-potato', ['Lemon Potatoes', 'লেবু আলু', 'नींबू आलू'], 'side', 'grill', 30, 1, 'potato lemon oliveoil mint', {}],
      ['md-tzatziki', ['Cucumber Yoghurt Dip', 'শসা দই ডিপ', 'खीरा दही डिप'], 'snack', 'salad', 10, 1, 'curd cucumber garlic mint oliveoil', {}],
      ['md-stuffed-eggplant', ['Stuffed Eggplant', 'ভরা বেগুন', 'भरवां बैंगन'], 'main', 'grill', 40, 2, 'brinjal tomato onion feta til', {}],
      ['md-lemon-rice', ['Lemon Rice', 'লেবু ভাত', 'नींबू चावल'], 'rice', 'rice', 25, 1, 'rice lemon peanuts oliveoil', {}],
    ],
  },
  japanese: {
    pack_id: 'recipes-japanese', region: 'japan', cuisine: 'japanese',
    seeds: [
      ['jp-miso-soup', ['Miso Soup', 'মিসো স্যুপ', 'मिसो सूप'], 'main', 'drink', 15, 1, 'miso tofu onion water', {}],
      ['jp-tofu-stirfry', ['Tofu Stir-fry', 'টফু স্টার-ফ্রাই', 'टोफू स्टिर-फ्राई'], 'main', 'noodle', 20, 2, 'tofu capsicum carrot soy sesameoil', {}],
      ['jp-veg-sushi', ['Vegetable Sushi Roll', 'সবজি সুশি রোল', 'सब्ज़ी सुशी रोल'], 'snack', 'salad', 30, 2, 'rice cucumber carrot avocado soy', {}],
      ['jp-veg-curry', ['Japanese Vegetable Curry', 'জাপানি সবজি কারি', 'जापानी सब्ज़ी करी'], 'main', 'curry', 40, 2, 'potato carrot onion pumpkin rice', {}],
      ['jp-edamame', ['Edamame Salad', 'এদামামে সালাদ', 'एदामामे सलाद'], 'snack', 'salad', 15, 2, 'peas cucumber sesameoil lemon', {}],
      ['jp-udon', ['Udon Noodle Soup', 'উডন নুডল স্যুপ', 'उडोन नूडल सूप'], 'main', 'noodle', 25, 2, 'noodles tofu spinach soy miso', {}],
      ['jp-egg-rice', ['Egg Rice Bowl', 'ডিম ভাত বাটি', 'अंडा चावल कटोरी'], 'main', 'rice', 20, 1, 'rice egg onion soy', {}],
      ['jp-sunomono', ['Cucumber Pickle', 'শসা আচার', 'खीरा अचार'], 'side', 'salad', 10, 1, 'cucumber til soy lemon', {}],
      ['jp-teriyaki-fish', ['Teriyaki Fish', 'টেরিয়াকি মাছ', 'टेरियाकी मछली'], 'main', 'grill', 25, 2, 'fish soy jaggery ginger sesameoil', {}],
      ['jp-onigiri', ['Rice Ball', 'ভাতের বল', 'चावल का बॉल'], 'snack', 'salad', 15, 1, 'rice cucumber til', {}],
    ],
  },
  middleEastern: {
    pack_id: 'recipes-middle-eastern', region: 'middle-east', cuisine: 'middle-eastern',
    seeds: [
      ['me-hummus', ['Hummus', 'হামুস', 'हम्मस'], 'snack', 'salad', 15, 1, 'chickpea tahini lemon garlic oliveoil', {}],
      ['me-falafel', ['Falafel', 'ফালাফেল', 'फलाफल'], 'snack', 'snack', 30, 1, 'chickpea onion coriander cumin', {}],
      ['me-tabbouleh', ['Tabbouleh', 'তাব্বুলে', 'तब्बूले'], 'salad', 'salad', 15, 1, 'coriander tomato mint lemon til', {}],
      ['me-shakshuka', ['Shakshuka', 'শাকশুকা', 'शकशुका'], 'breakfast', 'curry', 25, 2, 'egg tomato onion capsicum cumin', {}],
      ['me-mujadara', ['Mujadara', 'মুজাদারা', 'मुजादरा'], 'main', 'rice', 40, 1, 'rice masoor onion cumin oliveoil', {}],
      ['me-fattoush', ['Fattoush', 'ফাত্তুশ', 'फत्तूश'], 'salad', 'salad', 15, 1, 'bread cucumber tomato mint lemon', {}],
      ['me-stuffed-vine', ['Stuffed Grape Leaves', 'ভরা আঙুর পাতা', 'भरवां अंगूर पत्ते'], 'snack', 'rice', 45, 2, 'rice tomato mint lemon oliveoil', {}],
      ['me-lentil-rice', ['Lentil Rice', 'ডাল ভাত', 'दाल चावल'], 'main', 'rice', 35, 1, 'masoor rice onion cumin', {}],
      ['me-baba-ganoush', ['Baba Ganoush', 'বাবা গানুস', 'बाबा गनूश'], 'snack', 'salad', 30, 2, 'brinjal tahini lemon garlic oliveoil', {}],
      ['me-tahini-date-shake', ['Tahini Date Shake', 'তাহিনি খেজুর শেক', 'ताहिनी खजूर शेक'], 'drink', 'drink', 10, 2, 'tahini dates milk honey', {}],
    ],
  },
};
