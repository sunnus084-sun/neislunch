const API_KEY = '3aeace82f952472ab2151a44cf0e736b';
const API_BASE_URL = 'https://open.neis.go.kr/hub';

/**
 * Search schools by education office code and school name
 * @param {string} officeCode - Education office code (e.g., 'B10')
 * @param {string} schoolName - School name to search
 * @returns {Promise<Array>} Array of schools with { code, name }
 */
export async function searchSchools(officeCode, schoolName) {
  try {
    const url = `${API_BASE_URL}/schoolInfo`;
    const params = new URLSearchParams({
      KEY: API_KEY,
      TYPE: 'json',
      ATPT_OFCDC_SC_CODE: officeCode,
      SCHUL_NM: schoolName,
    });

    const response = await fetch(`${url}?${params}`);
    const data = await response.json();

    // Handle API response structure: API[1].row
    if (!data.schoolInfo) {
      return [];
    }

    const rows = data.schoolInfo[1]?.row || [];
    if (!Array.isArray(rows)) {
      return rows ? [rows] : [];
    }

    return rows.map(school => ({
      code: school.SD_SCHUL_CODE,
      name: school.SCHUL_NM,
    }));
  } catch (error) {
    console.error('Failed to search schools:', error);
    throw new Error('학교 검색에 실패했습니다.');
  }
}

/**
 * Get meal info for a specific date
 * @param {string} officeCode - Education office code (e.g., 'B10')
 * @param {string} schoolCode - School code
 * @param {string} dateStr - Date string in YYYYMMDD format
 * @returns {Promise<Object>} Meal info object
 */
export async function getMealInfo(officeCode, schoolCode, dateStr) {
  try {
    const url = `${API_BASE_URL}/mealServiceDietInfo`;
    const params = new URLSearchParams({
      KEY: API_KEY,
      TYPE: 'json',
      ATPT_OFCDC_SC_CODE: officeCode,
      SD_SCHUL_CODE: schoolCode,
      MLSV_YMD: dateStr,
      MMEAL_SC_CODE: '2', // 2 = lunch
    });

    const response = await fetch(`${url}?${params}`);
    const data = await response.json();

    // Handle API response structure: mealServiceDietInfo[1].row
    if (!data.mealServiceDietInfo) {
      return null;
    }

    const rows = data.mealServiceDietInfo[1]?.row || [];
    if (!Array.isArray(rows)) {
      return rows || null;
    }

    return rows[0] || null;
  } catch (error) {
    console.error('Failed to get meal info:', error);
    throw new Error('급식 정보 조회에 실패했습니다.');
  }
}

/**
 * Get weekly meal info (Monday to Friday)
 * @param {string} officeCode - Education office code
 * @param {string} schoolCode - School code
 * @param {Date} date - Reference date
 * @returns {Promise<Array>} Array of meal info for the week
 */
export async function getWeeklyMealInfo(officeCode, schoolCode, date) {
  // Get Monday of the week
  const dayOfWeek = date.getDay();
  const diff = date.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diff));

  const weekMeals = [];

  // Get meals for Mon-Fri
  for (let i = 0; i < 5; i++) {
    const currentDate = new Date(monday);
    currentDate.setDate(currentDate.getDate() + i);

    const dateStr = formatDate(currentDate);

    try {
      const meal = await getMealInfo(officeCode, schoolCode, dateStr);
      if (meal) {
        weekMeals.push({
          ...meal,
          date: currentDate,
          dateStr: dateStr,
          dayName: getDayName(i),
        });
      } else {
        weekMeals.push({
          date: currentDate,
          dateStr: dateStr,
          dayName: getDayName(i),
          DDISH_NM: null,
          error: '급식 정보가 없습니다.',
        });
      }
    } catch (error) {
      weekMeals.push({
        date: currentDate,
        dateStr: dateStr,
        dayName: getDayName(i),
        DDISH_NM: null,
        error: error.message,
      });
    }
  }

  return weekMeals;
}

/**
 * Format date to YYYYMMDD
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * Get Korean day name
 * @param {number} index - 0=Monday, 1=Tuesday, etc.
 * @returns {string}
 */
function getDayName(index) {
  const days = ['월요일', '화요일', '수요일', '목요일', '금요일'];
  return days[index];
}
