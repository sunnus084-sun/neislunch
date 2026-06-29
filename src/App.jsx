import { useState, useCallback } from 'react';
import { EDUCATION_OFFICES } from './data/educationOffices';
import { searchSchools, getWeeklyMealInfo } from './api/neis';
import './App.css';

export default function App() {
  const [selectedOffice, setSelectedOffice] = useState('');
  const [schoolSearchInput, setSchoolSearchInput] = useState('');
  const [schoolSearchResults, setSchoolSearchResults] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [mealData, setMealData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchingSchools, setSearchingSchools] = useState(false);

  const handleOfficeChange = (e) => {
    setSelectedOffice(e.target.value);
    setSelectedSchool(null);
    setSchoolSearchInput('');
    setSchoolSearchResults([]);
  };

  const handleSchoolSearch = useCallback(async () => {
    if (!selectedOffice) {
      setError('시도교육청을 선택해주세요.');
      return;
    }

    if (!schoolSearchInput.trim()) {
      setError('학교명을 입력해주세요.');
      return;
    }

    setSearchingSchools(true);
    setError('');

    try {
      const results = await searchSchools(selectedOffice, schoolSearchInput);
      if (results.length === 0) {
        setError('검색 결과가 없습니다.');
        setSchoolSearchResults([]);
      } else {
        setSchoolSearchResults(results);
      }
    } catch (err) {
      setError(err.message || '학교 검색에 실패했습니다.');
      setSchoolSearchResults([]);
    } finally {
      setSearchingSchools(false);
    }
  }, [selectedOffice, schoolSearchInput]);

  const handleSelectSchool = (school) => {
    setSelectedSchool(school);
    setSchoolSearchResults([]);
    setError('');
  };

  const handleMealSearch = async () => {
    if (!selectedOffice) {
      setError('시도교육청을 선택해주세요.');
      return;
    }

    if (!selectedSchool) {
      setError('학교를 선택해주세요.');
      return;
    }

    if (!selectedDate) {
      setError('조회 기준일을 선택해주세요.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const dateObj = new Date(selectedDate);
      const meals = await getWeeklyMealInfo(selectedOffice, selectedSchool.code, dateObj);
      setMealData(meals);
    } catch (err) {
      setError(err.message || '급식 정보 조회에 실패했습니다.');
      setMealData([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>학교 급식 조회</h1>
      </header>

      <main className="app-main">
        <div className="search-container">
          <div className="search-form">
            {/* Office Selection */}
            <div className="form-group">
              <label htmlFor="office-select">시도교육청 선택</label>
              <select
                id="office-select"
                value={selectedOffice}
                onChange={handleOfficeChange}
                className="form-input"
              >
                <option value="">-- 시도교육청을 선택하세요 --</option>
                {EDUCATION_OFFICES.map(office => (
                  <option key={office.code} value={office.code}>
                    {office.name}
                  </option>
                ))}
              </select>
            </div>

            {/* School Search */}
            <div className="form-group">
              <label htmlFor="school-search">학교명 검색</label>
              <div className="school-search-wrapper">
                <input
                  id="school-search"
                  type="text"
                  placeholder="학교명을 입력하세요"
                  value={schoolSearchInput}
                  onChange={(e) => setSchoolSearchInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSchoolSearch()}
                  className="form-input"
                />
                <button
                  onClick={handleSchoolSearch}
                  disabled={searchingSchools || !selectedOffice}
                  className="btn btn-search"
                >
                  {searchingSchools ? '검색 중...' : '검색'}
                </button>
              </div>

              {schoolSearchResults.length > 0 && (
                <div className="school-results">
                  {schoolSearchResults.map(school => (
                    <div
                      key={school.code}
                      className="school-result-item"
                      onClick={() => handleSelectSchool(school)}
                    >
                      {school.name}
                    </div>
                  ))}
                </div>
              )}

              {selectedSchool && (
                <div className="selected-school">
                  <span>선택됨: </span>
                  <strong>{selectedSchool.name}</strong>
                  <button
                    onClick={() => setSelectedSchool(null)}
                    className="btn-clear"
                  >
                    변경
                  </button>
                </div>
              )}
            </div>

            {/* Date Selection */}
            <div className="form-group">
              <label htmlFor="date-select">조회 기준일</label>
              <input
                id="date-select"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="form-input"
              />
            </div>

            {/* Search Button */}
            <div className="form-group">
              <button
                onClick={handleMealSearch}
                disabled={loading || !selectedOffice || !selectedSchool}
                className="btn btn-primary"
              >
                {loading ? '조회 중...' : '조회'}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}
        </div>

        {/* Meal Results */}
        {mealData.length > 0 && (
          <div className="results-container">
            <h2>주간 급식 정보</h2>
            <div className="meals-grid">
              {mealData.map((meal, index) => (
                <div key={index} className="meal-card">
                  <h3 className="meal-day">{meal.dayName}</h3>
                  <p className="meal-date">
                    {new Date(meal.dateStr.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3')).toLocaleDateString('ko-KR')}
                  </p>
                  <div className="meal-content">
                    {meal.error ? (
                      <p className="meal-error">{meal.error}</p>
                    ) : meal.DDISH_NM ? (
                      <>
                        <div className="meal-menu">
                          {meal.DDISH_NM.split('<br/>').map((dish, idx) => (
                            <p key={idx} className="dish">
                              {dish.trim().replace(/<\/?[^>]+(>|$)/g, '')}
                            </p>
                          ))}
                        </div>
                        {meal.NUTR_INFO && (
                          <p className="nutrition-info">{meal.NUTR_INFO}</p>
                        )}
                      </>
                    ) : (
                      <p className="meal-no-data">급식 정보가 없습니다.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {mealData.length === 0 && !loading && !error && selectedSchool && (
          <div className="no-results">
            조회 버튼을 클릭하여 급식 정보를 조회하세요.
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2024 학교 급식 조회 서비스 | NEIS Open API</p>
      </footer>
    </div>
  );
}
