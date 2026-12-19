// Ready-made item lists per shop type: [name, unit, section]. Owners tick what they sell and add prices.
const K = (cat, unit, names) => names.map((n) => [n, unit, cat]);

export const LISTS = {
  kirana: [
    ...K('Rice & grains', 'kg', ['సోనా మసూరి బియ్యం · Sona Masoori rice', 'బాస్మతి బియ్యం · Basmati rice', 'గోధుమ పిండి · Wheat atta', 'రవ్వ · Rava', 'మైదా · Maida', 'జొన్నలు · Jowar', 'రాగి పిండి · Ragi flour', 'అటుకులు · Poha']),
    ...K('Dals', 'kg', ['కంది పప్పు · Toor dal', 'పెసర పప్పు · Moong dal', 'మినప పప్పు · Urad dal', 'శనగ పప్పు · Chana dal', 'శనగలు · Chickpeas', 'పుట్నాల పప్పు · Roasted gram']),
    ...K('Oils & ghee', 'litre', ['సన్ఫ్లవర్ నూనె · Sunflower oil', 'పల్లి నూనె · Groundnut oil', 'పామాయిల్ · Palm oil', 'నువ్వుల నూనె · Sesame oil', 'నెయ్యి · Ghee']),
    ...K('Spices', 'packet', ['కారం · Chilli powder', 'పసుపు · Turmeric powder', 'ధనియాల పొడి · Coriander powder', 'గరం మసాలా · Garam masala', 'జీలకర్ర · Cumin', 'ఆవాలు · Mustard seeds', 'మిరియాలు · Pepper', 'చింతపండు · Tamarind']),
    ...K('Essentials', 'kg', ['చక్కెర · Sugar', 'బెల్లం · Jaggery', 'ఉప్పు · Salt', 'పల్లీలు · Groundnuts']),
    ...K('Tea, milk & snacks', 'packet', ['టీ పొడి · Tea powder', 'కాఫీ పొడి · Coffee powder', 'పాలు · Milk', 'బిస్కెట్లు · Biscuits', 'బ్రెడ్ · Bread', 'నూడుల్స్ · Noodles', 'చిప్స్ · Chips']),
    ...K('Soaps & care', 'piece', ['స్నానం సబ్బు · Bath soap', 'బట్టల సబ్బు · Washing soap', 'సర్ఫ్ · Detergent powder', 'షాంపూ · Shampoo', 'టూత్పేస్ట్ · Toothpaste', 'కొబ్బరి నూనె · Coconut oil', 'అగ్గిపెట్టె · Matchbox', 'అగరబత్తులు · Agarbatti']),
  ],
  food: [
    ...K('Pickles', 'kg', ['ఆవకాయ · Mango pickle', 'గోంగూర · Gongura pickle', 'నిమ్మకాయ · Lemon pickle', 'అల్లం · Ginger pickle', 'వెల్లుల్లి · Garlic pickle', 'టమాట · Tomato pickle', 'ఉసిరికాయ · Amla pickle', 'పండుమిర్చి · Red chilli pickle', 'చికెన్ పచ్చడి · Chicken pickle', 'రొయ్యల పచ్చడి · Prawn pickle']),
    ...K('Podis & powders', 'kg', ['కారం పొడి · Karam podi', 'కంది పొడి · Kandi podi', 'పల్లి పొడి · Peanut podi', 'కరివేపాకు పొడి · Curry leaf podi', 'సాంబార్ పొడి · Sambar powder']),
    ...K('Snacks & sweets', 'kg', ['చెక్కలు · Chekkalu', 'మురుకులు · Murukulu', 'సకినాలు · Sakinalu', 'అరిసెలు · Ariselu', 'సున్నుండలు · Sunnundalu', 'బూందీ లడ్డు · Boondi laddu']),
  ],
  mobile: [
    ...K('Accessories', 'piece', ['Charger', 'Fast charger', 'Data cable', 'Earphones', 'Bluetooth earbuds', 'Power bank', 'Back cover', 'Tempered glass', 'Memory card']),
    ...K('Services', 'none', ['Recharge', 'Screen replacement', 'Battery replacement', 'Software update', 'Phone repair']),
  ],
  tailor: [
    ...K('Ladies', 'from', ['Blouse stitching', 'Churidar stitching', 'Saree fall & pico', 'Lehenga stitching', 'Alteration']),
    ...K('Gents', 'from', ['Shirt stitching', 'Pant stitching', 'Kurta stitching', 'Alteration']),
    ...K('Kids', 'from', ['Kids frock', 'School uniform']),
  ],
  beauty: [
    ...K('Hair', 'from', ['Hair cut', 'Hair spa', 'Hair colour', 'Straightening']),
    ...K('Face', 'from', ['Threading', 'Facial', 'Clean-up', 'Waxing']),
    ...K('Bridal', 'from', ['Bridal makeup', 'Party makeup', 'Mehendi', 'Saree draping']),
  ],
  clothes: [
    ...K('Ladies', 'piece', ['Sarees', 'Kurtis', 'Dress materials', 'Lehengas', 'Leggings', 'Nighties']),
    ...K('Gents', 'piece', ['Shirts', 'T-shirts', 'Pants', 'Jeans', 'Lungis', 'Kurtas']),
    ...K('Kids', 'piece', ['Kids frocks', 'Kids shirts', 'School uniforms']),
  ],
  electrician: [
    ...K('Fittings', 'from', ['Fan fitting', 'Light fitting', 'Switch board', 'Geyser fitting', 'Doorbell']),
    ...K('Repairs', 'from', ['Fan repair', 'Wiring fault', 'Short circuit', 'MCB / fuse', 'Inverter repair']),
    ...K('AC', 'from', ['AC service', 'AC gas filling', 'AC installation']),
  ],
  tutor: [
    ...K('Classes', 'month', ['1st – 5th class', '6th – 8th class', '9th – 10th class', 'Inter (MPC/BiPC)']),
    ...K('Subjects', 'month', ['Maths', 'Science', 'English', 'Spoken English', 'Hindi', 'Computer basics']),
  ],
  repair: [
    ...K('Vehicles', 'from', ['Bike service', 'Puncture', 'Oil change', 'Battery check', 'Auto repair']),
    ...K('Home', 'from', ['TV repair', 'Fridge repair', 'Washing machine repair', 'Mixer repair', 'Water motor repair']),
  ],
  service: [],
  other: [],
};
