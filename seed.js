const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://oaeudkixnpryuufbyehm.supabase.co';
const supabaseKey = 'sb_publishable_Z6NlPonJdEa1dIfbfalhSA_kYDISgBz';
const supabase = createClient(supabaseUrl, supabaseKey);

const INITIAL_MANGOES = [
  { id: 'alphonso', name: 'Alphonso', origin: 'Ratnagiri, Maharashtra', desc: 'Rich saffron sweetness with velvet pulp.', pricePerKg: 799, farmer: 'Deshmukh Family Estate', taste: 'Notes of saffron, apricot, and honey. Buttery, fiberless texture.', nutrition: { calories: 60, carbs: '15g', sugars: '14g', fiber: '1.6g' } },
  { id: 'langra', name: 'Langra', origin: 'Lucknow, Uttar Pradesh', desc: 'Tangy-sweet with a fragrant, floral finish.', pricePerKg: 599, farmer: 'Sharma Orchards', taste: 'Distinctly sweet and tangy, with a lingering floral aroma.', nutrition: { calories: 55, carbs: '14g', sugars: '13g', fiber: '1.8g' } },
  { id: 'kesar', name: 'Kesar', origin: 'Gir Somnath, Gujarat', desc: 'Golden saffron pulp with royal depth.', pricePerKg: 699, farmer: 'Patel Heritage Farms', taste: 'Intensely sweet with a prominent saffron-like fragrance.', nutrition: { calories: 62, carbs: '16g', sugars: '15g', fiber: '1.5g' } },
  { id: 'chausa', name: 'Chausa', origin: 'Varanasi, Uttar Pradesh', desc: 'Aromatic, fiberless, with translucent flesh.', pricePerKg: 549, farmer: 'Singh Cultivators', taste: 'Exceptionally sweet, juicy, and aromatic, almost honey-like.', nutrition: { calories: 65, carbs: '17g', sugars: '16g', fiber: '1.2g' } },
  { id: 'dasheri', name: 'Dasheri', origin: 'Ramnagar, Uttar Pradesh', desc: 'The king\'s mango — sweet, fragrant, legendary.', pricePerKg: 649, farmer: 'Verma Brothers', taste: 'Sweet, highly fragrant with a very thin skin and firm pulp.', nutrition: { calories: 58, carbs: '14.5g', sugars: '13.5g', fiber: '1.7g' } },
  { id: 'neelam', name: 'Neelam', origin: 'Punjab, India', desc: 'Buttery sweetness with a delicate floral note.', pricePerKg: 499, farmer: 'Dhillon Farms', taste: 'Buttery texture with a smooth, sweet, and mild floral flavor.', nutrition: { calories: 50, carbs: '13g', sugars: '12g', fiber: '2.0g' } },
];

async function seed() {
  for (const mango of INITIAL_MANGOES) {
    const { error } = await supabase.from('mango_varieties').upsert(mango);
    if (error) {
      console.error(`Failed to insert ${mango.name}:`, error.message);
    } else {
      console.log(`Successfully inserted ${mango.name}`);
    }
  }
}

seed();
