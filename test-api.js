import { searchSchools, getWeeklyMealInfo } from './src/api/neis.js';

async function runTests() {
  console.log('🧪 Starting API validation tests...\n');

  // Test 1: Search schools
  console.log('📋 Test 1: searchSchools("B10", "오금중학교")');
  try {
    const results = await searchSchools('B10', '오금중학교');
    console.log(`✅ API call successful. Found ${results.length} school(s).`);
    
    const target = results.find(s => s.code === '7130197');
    if (target) {
      console.log(`✅ Target school found: { code: "${target.code}", name: "${target.name}" }`);
    } else {
      console.log('❌ Target school NOT found. Results:');
      results.forEach(s => console.log(`   - ${s.name} (${s.code})`));
    }
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
  }

  console.log('\n');

  // Test 2: Get meal info
  console.log('📋 Test 2: getWeeklyMealInfo("B10", "7130197", today)');
  try {
    const today = new Date();
    const meals = await getWeeklyMealInfo('B10', '7130197', today);
    console.log(`✅ API call successful. Got ${meals.length} day(s) of meal info.`);
    
    meals.forEach(meal => {
      console.log(`\n   ${meal.dayName} (${meal.dateStr})`);
      if (meal.error) {
        console.log(`   ⚠️  ${meal.error}`);
      } else if (meal.DDISH_NM) {
        console.log(`   🍽️  ${meal.DDISH_NM.substring(0, 100)}...`);
      } else {
        console.log(`   ℹ️  No meal data`);
      }
    });
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
  }

  console.log('\n✅ Tests completed!\n');
}

runTests();
