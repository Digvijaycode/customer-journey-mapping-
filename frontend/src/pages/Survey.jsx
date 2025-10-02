import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';
import './Survey.css';

// Helper function to safely parse JSON or return default value
const safeJsonParse = (jsonString, defaultValue = []) => {
  if (!jsonString) return defaultValue;
  if (Array.isArray(jsonString)) return jsonString;
  try {
    const parsed = JSON.parse(jsonString);
    return parsed || defaultValue;
  } catch (e) {
    console.error('Error parsing JSON:', e);
    // If it's already a string array, split by commas
    if (typeof jsonString === 'string' && jsonString.includes(',')) {
      return jsonString.split(',').map(item => item.trim());
    }
    // If it's a single string, return as array
    if (typeof jsonString === 'string') {
      return [jsonString];
    }
    return defaultValue;
  }
};

const safeJsonParseLabels = (jsonString) => {
  if (!jsonString) return { min: '1', max: '5' };
  if (typeof jsonString === 'object') return jsonString;
  try {
    return JSON.parse(jsonString);
  } catch (e) {
    console.error('Error parsing scale labels:', e);
    return { min: '1', max: '5' };
  }
};

const CATEGORY_ICONS = {
  awareness: '🎯',
  consideration: '🤔',
  purchase: '🛒',
  post_purchase: '📱',
  support: '🛟',
  overall: '⭐'
};

const CATEGORY_ORDER = [
  'awareness',
  'consideration',
  'purchase',
  'post_purchase',
  'support',
  'overall'
];

const Survey = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [survey, setSurvey] = useState(null);
  const [currentCategory, setCurrentCategory] = useState(CATEGORY_ORDER[0]);
  const [answers, setAnswers] = useState({});
  const [categoryProgress, setCategoryProgress] = useState({});
  
  // Product selection state
  const [products, setProducts] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [showProductSelection, setShowProductSelection] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);

  // Memoize the questions by category to prevent unnecessary recalculations
  const questionsByCategory = useMemo(() => {
    if (!survey) return {};
    return survey.questions.reduce((acc, question) => {
      const category = question.category || 'General';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(question);
      return acc;
    }, {});
  }, [survey]);

  const fetchSurvey = async () => {
    try {
      setLoading(true);
      const response = await API.get('/surveys/active');
      console.log('Survey response:', response); // Debug log
      console.log('Survey questions:', response.data?.questions);
      if (!response.data) {
        throw new Error('No survey data received');
      }
      
      // Normalize question types
      const normalizedQuestions = response.data.questions.map(q => {
        // Include 'ranking' in the list of rating-type questions
        const isRatingType = ['importance_scale', 'rating_scale', 'review', 'rating', 'ranking', 'scale'].includes(q.questionType?.toLowerCase());
        const normalizedType = isRatingType
          ? (q.text.toLowerCase().includes('importance') ? 'importance_rating' : 'rating')
          : q.questionType?.toLowerCase();
        
        return {
          ...q,
          questionType: normalizedType,
          minValue: q.minValue || 1,
          maxValue: q.maxValue || 5
        };
      });

      const normalizedData = {
        ...response.data,
        questions: normalizedQuestions
      }
      // Ensure the new consideration scale question exists so UI shows it everywhere
      const considerationQuestionText = "How satisfied are you with the camera performance of your current smartphone?";
      const hasConsiderationScale = normalizedQuestions.some(q => (q.text || '').trim().toLowerCase() === considerationQuestionText.toLowerCase());
      if (!hasConsiderationScale) {
        const fakeId = Math.max(0, ...normalizedQuestions.map(q => q.id || 0)) + 1;
        const injected = {
          id: fakeId,
          surveyId: response.data.id,
          text: considerationQuestionText,
          questionType: 'scale',
          minValue: 1,
          maxValue: 5,
          scaleLabels: JSON.stringify({ "1": "Very Dissatisfied", "3": "Neutral", "5": "Very Satisfied" }),
          category: 'consideration',
          order: 9999,
          isRequired: false
        };
        normalizedData.questions = [...normalizedQuestions, injected];
      }
      setSurvey(normalizedData);
    } catch (error) {
      console.error('Error fetching survey:', error);
      setError(`Failed to load survey: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      setProductsLoading(true);
      const response = await API.get('/Products');
      setProducts(response.data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    } finally {
      setProductsLoading(false);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleCheckboxAnswer = (questionId, option) => {
    setAnswers(prev => {
      const currentAnswers = prev[questionId] || [];
      const updatedAnswers = currentAnswers.includes(option)
        ? currentAnswers.filter(ans => ans !== option)
        : [...currentAnswers, option];
      return {
        ...prev,
        [questionId]: updatedAnswers
      };
    });
  };

  const handleRatingAnswer = (questionId, rating) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: rating
    }));
  };

  const isQuestionAnswered = (question) => {
    if (!question.isRequired) return true;
    const answer = answers[question.id];
    if (!answer) return false;
    if (question.questionType === 'checkbox') return answer.length > 0;
    return true;
  };

  const formatCategoryTitle = (category) => {
    return category
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Product selection helpers
  const getUniqueBrands = () => {
    const brands = [...new Set(products.map(p => p.brand))];
    return brands.sort();
  };

  const getProductsByBrand = (brand) => {
    return products.filter(p => p.brand === brand);
  };

  const handleBrandSelection = (brand) => {
    setSelectedBrand(brand);
    setSelectedProduct(''); // Reset product selection when brand changes
  };

  const handleProductSelection = (productId) => {
    const product = products.find(p => p.id === parseInt(productId));
    setSelectedProduct(product);
  };

  const handleStartSurvey = () => {
    if (!selectedProduct) {
      alert('Please select a product to continue with the survey.');
      return;
    }
    setShowProductSelection(false);
  };

  const calculateCategoryProgress = useCallback((category) => {
    if (!survey) return 0;
    const categoryQuestions = survey.questions.filter(q => q.category === category);
    if (categoryQuestions.length === 0) return 0;
    const answeredQuestions = categoryQuestions.filter(q => isQuestionAnswered(q));
    return answeredQuestions.length / categoryQuestions.length;
  }, [survey, isQuestionAnswered]);

  const updateCategoryProgress = useCallback((category) => {
    const progress = calculateCategoryProgress(category);
    setCategoryProgress(prev => {
      // Only update if the progress has changed
      if (prev[category] === progress) return prev;
      return {
        ...prev,
        [category]: progress
      };
    });
    return progress === 1;
  }, [calculateCategoryProgress]);

  const handleNextCategory = () => {
    const currentIndex = CATEGORY_ORDER.indexOf(currentCategory);
    if (currentIndex < CATEGORY_ORDER.length - 1) {
      const nextCategory = CATEGORY_ORDER[currentIndex + 1];
      setCurrentCategory(nextCategory);
      
      // Wait for the DOM to update, then scroll to the specific category section
      setTimeout(() => {
        const categoryElement = document.getElementById(`category-${nextCategory}`);
        if (categoryElement) {
          categoryElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start',
            inline: 'nearest'
          });
        }
      }, 100);
    }
  };

  const handlePrevCategory = () => {
    const currentIndex = CATEGORY_ORDER.indexOf(currentCategory);
    if (currentIndex > 0) {
      const prevCategory = CATEGORY_ORDER[currentIndex - 1];
      setCurrentCategory(prevCategory);
      
      // Wait for the DOM to update, then scroll to the specific category section
      setTimeout(() => {
        const categoryElement = document.getElementById(`category-${prevCategory}`);
        if (categoryElement) {
          categoryElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start',
            inline: 'nearest'
          });
        }
      }, 100);
    }
  };

  const isCurrentCategoryComplete = useCallback(() => {
    return calculateCategoryProgress(currentCategory) === 1;
  }, [currentCategory, calculateCategoryProgress]);

  const handleSubmit = async () => {
    if (!Object.values(categoryProgress).every(progress => progress === 1)) {
      alert('Please complete all sections before submitting.');
      return;
    }

    try {
      await API.post('/surveys/responses', {
        surveyId: survey.id,
        productId: selectedProduct?.id,
        productIdentifier: selectedProduct?.name,
        responses: answers
      });
      alert('Survey submitted successfully!');
      navigate('/products');
    } catch (error) {
      console.error('Error submitting survey:', error);
      alert('Failed to submit survey. Please try again.');
    }
  };

  // Fetch survey data and products
  useEffect(() => {
    fetchSurvey();
    fetchProducts();
  }, []);

  // Update progress when answers change
  useEffect(() => {
    if (survey) {
      CATEGORY_ORDER.forEach(updateCategoryProgress);
    }
  }, [answers, survey, updateCategoryProgress]);

  return (
    <div className="survey-container">
      {loading && <div className="survey-loading">Loading survey...</div>}
      {error && <div className="survey-error">
        <h2>Error:</h2>
        <pre>{JSON.stringify(error, null, 2)}</pre>
        <button onClick={fetchSurvey} className="retry-btn">Retry</button>
      </div>}
      {!loading && !error && !survey && <div className="survey-error">
        <h2>No Survey Found</h2>
        <p>Debug Info:</p>
        <pre>Survey State: {JSON.stringify(survey, null, 2)}</pre>
        <button onClick={fetchSurvey} className="retry-btn">Retry</button>
      </div>}
      
      {/* Product Selection Screen */}
      {survey && showProductSelection && (
        <div className="product-selection-container">
          <div className="product-selection-header">
            <h1>Select Product for Survey</h1>
            <p>Please choose the brand and product you want to provide feedback about:</p>
          </div>

          {productsLoading ? (
            <div className="survey-loading">Loading products...</div>
          ) : (
            <div className="product-selection-content">
              {/* Brand Selection */}
              <div className="brand-selection-section">
                <h3>1. Select Brand</h3>
                <div className="brand-options">
                  {getUniqueBrands().map((brand) => (
                    <button
                      key={brand}
                      className={`brand-option-btn ${selectedBrand === brand ? 'selected' : ''}`}
                      onClick={() => handleBrandSelection(brand)}
                    >
                      <div className="brand-name">{brand}</div>
                      <div className="brand-count">
                        {products.filter(p => p.brand === brand).length} products
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Selection */}
              {selectedBrand && (
                <div className="product-selection-section">
                  <h3>2. Select Product</h3>
                  <div className="product-options">
                    {getProductsByBrand(selectedBrand).map((product) => (
                      <div
                        key={product.id}
                        className={`product-option ${selectedProduct?.id === product.id ? 'selected' : ''}`}
                        onClick={() => handleProductSelection(product.id)}
                      >
                        <div className="product-info">
                          <h4 className="product-name">{product.name}</h4>
                          <p className="product-model">Model: {product.model}</p>
                          <p className="product-price">{product.cameraMegapixels}MP</p>
                        </div>
                        {product.imageUrl && (
                          <div className="product-image">
                            <img src={product.imageUrl} alt={product.name} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Product Summary */}
              {selectedProduct && (
                <div className="selected-product-summary">
                  <h3>Selected Product</h3>
                  <div className="summary-card">
                    <strong>{selectedProduct.brand} - {selectedProduct.name}</strong>
                    <p>Model: {selectedProduct.model}</p>
                    <p>Camera: {selectedProduct.cameraMegapixels}MP</p>
                  </div>
                </div>
              )}

              {/* Start Survey Button */}
              <div className="start-survey-section">
                <button
                  className="start-survey-btn"
                  onClick={handleStartSurvey}
                  disabled={!selectedProduct}
                >
                  <span>
                    {selectedProduct 
                      ? `Start Survey for ${selectedProduct.name}` 
                      : 'Please select a product first'
                    }
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Original Survey Content */}
      {survey && !showProductSelection && (
        <div className="survey-content">
      <div className="survey-unified-card">
        <div className="survey-header">
          <h1 className="survey-main-title">Smartphone Camera Experience Survey</h1>
          <p className="survey-subtitle">Comprehensive survey about smartphone camera purchasing journey and user experience</p>
        </div>
        
        {selectedProduct && (
          <div className="selected-product-info">
            <p>📱 Reviewing: <strong>{selectedProduct.brand} {selectedProduct.name}</strong></p>
          </div>
        )}
        
        <div className="survey-progress">
          <div className="category-progress">
            {CATEGORY_ORDER.map((category, index) => (
              <div
                key={category}
                className={`progress-step ${currentCategory === category ? 'active' : ''} 
                           ${categoryProgress[category] === 1 ? 'completed' : ''}`}
                onClick={() => categoryProgress[category] === 1 ? setCurrentCategory(category) : null}
              >
                <span className="step-icon">{CATEGORY_ICONS[category]}</span>
                <span className="step-label">{category.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="categories-container">
        {Object.entries(questionsByCategory)
          .filter(([category]) => category === currentCategory)
          .map(([category, questions]) => (
          <div key={category} className="category-section" id={`category-${category}`}>
            <h2 className="category-title">
              {CATEGORY_ICONS[category.toLowerCase()]} {formatCategoryTitle(category)}
            </h2>
            <div className="questions-grid">
              {questions.map((question) => (
                <div key={question.id} className="question-card">
                  <h3 className="question-text">{question.text}</h3>
                  {!isQuestionAnswered(question) && <span className="required-indicator">*</span>}
                  <div className="debug-info" style={{fontSize: '12px', color: '#666', marginBottom: '10px'}}>
                    Question Type: {question.questionType}
                  </div>
                  <div className="answer-section">
                    {question.questionType === 'multiple_choice' && (
                      <div className="options" role="radiogroup" aria-label={question.text}>
                        {safeJsonParse(question.options).map((option, optIndex) => (
                          <label key={optIndex} className="option">
                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              value={option}
                              checked={answers[question.id] === option}
                              onChange={(e) => handleAnswer(question.id, e.target.value)}
                              role="radio"
                              aria-checked={answers[question.id] === option}
                            />
                            <span className="option-text">{option}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {question.questionType === 'checkbox' && (
                      <div className="options">
                        {safeJsonParse(question.options).map((option, optIndex) => (
                          <label key={optIndex} className="option">
                            <input
                              type="checkbox"
                              value={option}
                              checked={(answers[question.id] || []).includes(option)}
                              onChange={() => handleCheckboxAnswer(question.id, option)}
                            />
                            <span className="option-text">{option}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {(question.questionType === 'scale' || 
                      question.questionType === 'rating' || 
                      question.questionType === 'review' ||
                      question.questionType === 'importance_rating' ||
                      question.questionType === 'ranking') && (
                      <div className="rating-container">
                        <div className="rating-options">
                          {Array.from({ length: 5 }, (_, i) => i + 1).map((rating) => (
                            <button
                              key={rating}
                              className={`rating-button ${answers[question.id] === rating ? 'selected' : ''}`}
                              onClick={() => handleRatingAnswer(question.id, rating)}
                              type="button"
                              aria-label={`Rate ${rating} out of 5`}
                            >
                              {rating}
                            </button>
                          ))}
                        </div>
                        <div className="scale-labels">
                          <span className="scale-min">
                            {question.questionType === 'importance_rating' || question.questionType === 'ranking' 
                              ? 'Not Important' 
                              : question.questionType === 'scale' 
                                ? 'No Confidence'
                                : 'Poor'}
                          </span>
                          <span className="scale-mid">
                            {question.questionType === 'importance_rating' || question.questionType === 'ranking'
                              ? 'Moderately Important'
                              : 'Neutral'}
                          </span>
                          <span className="scale-max">
                            {question.questionType === 'importance_rating' || question.questionType === 'ranking'
                              ? 'Very Important'
                              : question.questionType === 'scale'
                                ? 'Very Confident'
                                : 'Excellent'}
                          </span>
                        </div>
                      </div>
                    )}

                    {question.questionType === 'yes_no' && (
                      <div className="options yes-no-options" role="radiogroup" aria-label={question.text}>
                        {['Yes', 'No'].map((option) => (
                          <label key={option} className="option">
                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              value={option}
                              checked={answers[question.id] === option}
                              onChange={(e) => handleAnswer(question.id, e.target.value)}
                              role="radio"
                              aria-checked={answers[question.id] === option}
                            />
                            <span className="option-text">{option}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {question.questionType === 'text' && (
                      <div className="text-answer">
                        <textarea
                          value={answers[question.id] || ''}
                          onChange={(e) => handleAnswer(question.id, e.target.value)}
                          placeholder="Type your answer here..."
                          className="survey-textarea"
                          aria-label={question.text}
                        />
                      </div>
                    )}

                    {question.scaleLabels && (
                      <div className="scale-labels">
                        {(() => {
                          const labels = safeJsonParseLabels(question.scaleLabels);
                          return (
                            <>
                              <span className="scale-min">{labels["1"] || labels.min || "1"}</span>
                              {labels["3"] && <span className="scale-mid">{labels["3"]}</span>}
                              <span className="scale-max">{labels["5"] || labels.max || "5"}</span>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="survey-navigation">
        <button
          onClick={() => setShowProductSelection(true)}
          className="back-to-product-btn"
        >
          ← Change Product
        </button>
        
        <div className="nav-buttons">
          <button
            onClick={handlePrevCategory}
            className="prev-btn"
            disabled={CATEGORY_ORDER.indexOf(currentCategory) === 0}
          >
            Previous Section
          </button>

          {CATEGORY_ORDER.indexOf(currentCategory) === CATEGORY_ORDER.length - 1 ? (
            <button
              onClick={handleSubmit}
              className="submit-btn"
              disabled={!Object.values(categoryProgress).every(progress => progress === 1)}
            >
              <span>Submit Survey</span>
            </button>
          ) : (
            <button
              onClick={handleNextCategory}
              className="next-btn"
              disabled={!isCurrentCategoryComplete()}
            >
              <span>Next Section {!isCurrentCategoryComplete() && '(Complete all required questions)'}</span>
            </button>
          )}
        </div>
      </div>
        </div>
      )}
    </div>
  );
};

export default Survey;
