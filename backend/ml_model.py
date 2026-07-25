import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.svm import SVC
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import joblib
import os

class FraudDetectionML:
    def __init__(self):
        self.models = {}
        self.encoders = {}
        self.scaler = StandardScaler()
        self.trained = False
        self.best_model_name = None
        self.model_performance = {}
        
    def create_sample_data(self):
        """Create realistic training data for fraud detection"""
        np.random.seed(42)
        n_samples = 10000
        
        data = {
            'amount': np.random.uniform(10, 50000, n_samples),
            'merchant_type': np.random.choice(['online', 'pos', 'atm', 'utility', 'education', 'hotel', 'unknown'], n_samples),
            'time_of_day': np.random.choice(['daytime', 'evening', 'late_night'], n_samples),
            'location': np.random.choice(['local', 'national', 'international', 'unknown'], n_samples),
            'frequency': np.random.choice(['normal', 'rare', 'first_time'], n_samples),
        }
        
        df = pd.DataFrame(data)
        
        # REAL WORLD FRAUD DETECTION LOGIC
        fraud_labels = []
        for i in range(n_samples):
            risk = 0
            amount = df.loc[i, 'amount']
            merchant = df.loc[i, 'merchant_type']
            time = df.loc[i, 'time_of_day']
            location = df.loc[i, 'location']
            frequency = df.loc[i, 'frequency']
            
            # ============ SAFE SCENARIOS (Low risk even with large amounts) ============
            
            # Education payments (university fees, tuition) - ALWAYS SAFE
            if merchant == 'education':
                risk -= 0.3  # Reduce risk
            
            # Utility bills - ALWAYS SAFE
            if merchant == 'utility':
                risk -= 0.2
            
            # POS at local shops during daytime - SAFE
            if merchant == 'pos' and time == 'daytime' and location == 'local':
                risk -= 0.2
            
            # ATM withdrawals in local area - SAFE (even large amounts for car/house)
            if merchant == 'atm' and location == 'local' and frequency == 'normal':
                risk -= 0.2
            
            # ============ FRAUD SCENARIOS (High risk) ============
            
            # Unknown merchant - HIGH RISK (even small amounts)
            if merchant == 'unknown':
                risk += 0.5
            
            # Unknown location - HIGH RISK
            if location == 'unknown':
                risk += 0.5
            
            # Late night transactions - HIGH RISK (except known merchants)
            if time == 'late_night':
                if merchant not in ['education', 'utility']:
                    risk += 0.35
            
            # First time with merchant - HIGHER RISK
            if frequency == 'first_time':
                risk += 0.3
            elif frequency == 'rare':
                risk += 0.15
            
            # International transactions - RISKY (except known patterns)
            if location == 'international':
                if frequency == 'first_time' or merchant == 'unknown':
                    risk += 0.4
                else:
                    risk += 0.15
            
            # Large amount + suspicious context = HIGH RISK
            if amount > 10000:
                # Large amount is risky ONLY if other factors are suspicious
                if merchant == 'unknown' or location == 'unknown' or frequency == 'first_time':
                    risk += 0.4
                elif time == 'late_night':
                    risk += 0.3
                # Large amount with normal context (university, car, house) - NO extra risk
            elif amount > 5000:
                if merchant == 'unknown' or location == 'unknown':
                    risk += 0.25
                elif frequency == 'first_time' and time == 'late_night':
                    risk += 0.2
            
            # ============ SPECIAL SAFE CASES ============
            
            # Large ATM withdrawal in local area (car purchase, house rent) - SAFE
            if merchant == 'atm' and location == 'local' and amount > 10000:
                risk -= 0.3
            
            # Online shopping from trusted local merchants - SAFER
            if merchant == 'online' and location == 'local' and frequency == 'normal':
                risk -= 0.1
            
            # Daytime transactions at physical stores - SAFE
            if merchant == 'pos' and time == 'daytime':
                risk -= 0.15
            
            # Add small random noise
            risk += np.random.uniform(-0.1, 0.1)
            
            # Determine fraud (threshold 0.35)
            is_fraud = 1 if risk > 0.35 else 0
            fraud_labels.append(is_fraud)
        
        df['is_fraud'] = fraud_labels
        
        # Print statistics
        fraud_count = df['is_fraud'].sum()
        print(f"   Training data: {fraud_count} fraud cases out of {n_samples} ({fraud_count/n_samples*100:.1f}%)")
        
        return df
    
    def train(self):
        """Train all 5 ML classifiers"""
        print("="*60)
        print("📊 TRAINING 5 MACHINE LEARNING CLASSIFIERS")
        print("="*60)
        
        # Create training data
        df = self.create_sample_data()
        print(f"\n📁 Training Data: {len(df)} transactions")
        print(f"   Fraud cases: {df['is_fraud'].sum()}")
        print(f"   Normal cases: {len(df) - df['is_fraud'].sum()}")
        
        # Encode categorical variables
        categorical_cols = ['merchant_type', 'time_of_day', 'location', 'frequency']
        for col in categorical_cols:
            le = LabelEncoder()
            df[col + '_encoded'] = le.fit_transform(df[col])
            self.encoders[col] = le
        
        # Prepare features
        feature_cols = ['amount', 'merchant_type_encoded', 'time_of_day_encoded', 
                        'location_encoded', 'frequency_encoded']
        X = df[feature_cols].values
        y = df['is_fraud'].values
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)
        
        # 1. Logistic Regression
        print("\n1️⃣ Training Logistic Regression...")
        lr = LogisticRegression(random_state=42, max_iter=1000)
        lr.fit(X_train, y_train)
        self.models['Logistic Regression'] = lr
        
        # 2. Decision Tree
        print("2️⃣ Training Decision Tree...")
        dt = DecisionTreeClassifier(max_depth=12, random_state=42)
        dt.fit(X_train, y_train)
        self.models['Decision Tree'] = dt
        
        # 3. K-Nearest Neighbors (KNN)
        print("3️⃣ Training K-Nearest Neighbors (KNN)...")
        knn = KNeighborsClassifier(n_neighbors=7)
        knn.fit(X_train, y_train)
        self.models['KNN'] = knn
        
        # 4. Naive Bayes
        print("4️⃣ Training Naive Bayes...")
        nb = GaussianNB()
        nb.fit(X_train, y_train)
        self.models['Naive Bayes'] = nb
        
        # 5. SVM (Support Vector Machine)
        print("5️⃣ Training SVM...")
        svm = SVC(kernel='rbf', probability=True, random_state=42)
        svm.fit(X_train, y_train)
        self.models['SVM'] = svm
        
        # Evaluate all models
        print("\n" + "="*60)
        print("📈 MODEL PERFORMANCE COMPARISON")
        print("="*60)
        
        best_accuracy = 0
        
        for name, model in self.models.items():
            y_pred = model.predict(X_test)
            accuracy = accuracy_score(y_test, y_pred) * 100
            precision = precision_score(y_test, y_pred) * 100
            recall = recall_score(y_test, y_pred) * 100
            f1 = f1_score(y_test, y_pred) * 100
            
            self.model_performance[name] = {
                'accuracy': round(accuracy, 2),
                'precision': round(precision, 2),
                'recall': round(recall, 2),
                'f1': round(f1, 2)
            }
            
            print(f"\n📌 {name}:")
            print(f"   Accuracy:  {accuracy:.2f}%")
            print(f"   Precision: {precision:.2f}%")
            print(f"   Recall:    {recall:.2f}%")
            print(f"   F1 Score:  {f1:.2f}%")
            
            if accuracy > best_accuracy:
                best_accuracy = accuracy
                self.best_model_name = name
        
        print("\n" + "="*60)
        print(f"🏆 BEST MODEL: {self.best_model_name}")
        print(f"   Accuracy: {best_accuracy:.2f}%")
        print("="*60)
        
        # Save all models
        joblib.dump(self.models, 'fraud_models.pkl')
        joblib.dump(self.encoders, 'ml_encoders.pkl')
        joblib.dump(self.scaler, 'scaler.pkl')
        joblib.dump(self.best_model_name, 'best_model.pkl')
        joblib.dump(self.model_performance, 'model_performance.pkl')
        
        self.trained = True
        print("\n✅ All 5 models saved successfully!")
        
        return self.model_performance
    
    def predict(self, amount, merchant_type, time_of_day, location, frequency):
        """Predict using the best model with real-world logic"""
        if not self.trained:
            if os.path.exists('fraud_models.pkl'):
                self.models = joblib.load('fraud_models.pkl')
                self.encoders = joblib.load('ml_encoders.pkl')
                self.scaler = joblib.load('scaler.pkl')
                self.best_model_name = joblib.load('best_model.pkl')
                self.model_performance = joblib.load('model_performance.pkl')
                self.trained = True
                print(f"✅ Models loaded! Using {self.best_model_name}")
            else:
                self.train()
        
        try:
            # Encode inputs
            merchant_encoded = self.encoders['merchant_type'].transform([merchant_type])[0]
            time_encoded = self.encoders['time_of_day'].transform([time_of_day])[0]
            location_encoded = self.encoders['location'].transform([location])[0]
            frequency_encoded = self.encoders['frequency'].transform([frequency])[0]
            
            # Create feature array
            features = np.array([[amount, merchant_encoded, time_encoded, 
                                  location_encoded, frequency_encoded]])
            
            # Scale features
            features_scaled = self.scaler.transform(features)
            
            # Get best model
            best_model = self.models[self.best_model_name]
            
            # Predict
            prediction = best_model.predict(features_scaled)[0]
            
            # Get probability/confidence
            if hasattr(best_model, 'predict_proba'):
                proba = best_model.predict_proba(features_scaled)[0]
                confidence = max(proba) * 100
            else:
                confidence = 85.0
            
            is_fraud = bool(prediction == 1)
            
            # Generate human-readable reason
            reasons = []
            
            # Check for safe scenarios first
            is_safe_scenario = False
            safe_reason = ""
            
            # SAFE: Education payment (university fees)
            if merchant_type == 'utility':
                is_safe_scenario = True
                safe_reason = "This is a utility bill payment, which is typically safe."
            
            # SAFE: Local ATM withdrawal (car purchase, house rent)
            if merchant_type == 'atm' and location == 'local' and frequency == 'normal':
                is_safe_scenario = True
                safe_reason = "Local ATM withdrawal with normal frequency. This appears to be a legitimate transaction."
            
            # SAFE: Daytime POS purchase at local store
            if merchant_type == 'pos' and time_of_day == 'daytime' and location == 'local':
                is_safe_scenario = True
                safe_reason = "Daytime purchase at a local physical store. This matches normal shopping behavior."
            
            # Risk factors for fraud
            if merchant_type == 'unknown':
                reasons.append("⚠️ Unknown merchant - this is a major red flag")
            
            if location == 'unknown':
                reasons.append("⚠️ Unknown location - cannot verify where this transaction is from")
            
            if time_of_day == 'late_night':
                if merchant_type not in ['education', 'utility']:
                    reasons.append("⚠️ Late night transaction - unusual timing")
            
            if frequency == 'first_time':
                reasons.append("⚠️ First time transaction with this merchant")
            elif frequency == 'rare':
                reasons.append("⚠️ Rare transaction type - not your usual pattern")
            
            if location == 'international' and frequency == 'first_time':
                reasons.append("⚠️ International transaction for the first time")
            
            # Large amount risk only when combined with suspicious factors
            if amount > 10000 and (merchant_type == 'unknown' or location == 'unknown' or frequency == 'first_time'):
                reasons.append(f"⚠️ Very large amount (${amount}) combined with suspicious factors")
            elif amount > 5000 and (merchant_type == 'unknown' or location == 'unknown'):
                reasons.append(f"⚠️ Large amount (${amount}) with unverified merchant/location")
            
            if is_fraud:
                if is_safe_scenario:
                    # Override: Even if ML says fraud, if it's a safe scenario, mark as safe
                    return {
                        'prediction': 'safe',
                        'confidence': round(confidence, 1),
                        'reason': f"✅ {safe_reason} Amount: ${amount}. This appears to be a legitimate transaction.",
                        'classifier_used': self.best_model_name
                    }
                elif reasons:
                    reason = f"🚨 FRAUD DETECTED! {', '.join(reasons)}. Our {self.best_model_name} classifier recommends blocking this transaction."
                else:
                    reason = f"🚨 FRAUD DETECTED! Our {self.best_model_name} classifier flagged this transaction as suspicious."
            else:
                if reasons:
                    reason = f"✅ Safe but note: {', '.join(reasons[:2])}. Transaction appears normal."
                else:
                    reason = f"✅ SAFE TRANSACTION! Amount: ${amount}, Merchant: {merchant_type}, Location: {location}, Time: {time_of_day}. This matches normal spending patterns."
            
            return {
                'prediction': 'fraud' if is_fraud else 'safe',
                'confidence': round(confidence, 1),
                'reason': reason,
                'classifier_used': self.best_model_name
            }
            
        except Exception as e:
            print(f"Prediction error: {e}")
            return self._fallback(amount, merchant_type, time_of_day, location, frequency)
    
    def _fallback(self, amount, merchant_type, time_of_day, location, frequency):
        """Real-world fallback logic"""
        risk_score = 0
        
        # Safe scenarios - reduce risk
        if merchant_type == 'utility':
            return {
                'prediction': 'safe',
                'confidence': 95,
                'reason': "✅ Utility bill payment. This is a normal, safe transaction.",
                'classifier_used': 'Rule-Based'
            }
        
        if merchant_type == 'atm' and location == 'local':
            return {
                'prediction': 'safe',
                'confidence': 90,
                'reason': f"✅ Local ATM withdrawal of ${amount}. This appears to be a normal transaction.",
                'classifier_used': 'Rule-Based'
            }
        
        # Risk factors
        if merchant_type == 'unknown':
            risk_score += 50
        if location == 'unknown':
            risk_score += 50
        if time_of_day == 'late_night':
            risk_score += 35
        if frequency == 'first_time':
            risk_score += 35
        if location == 'international':
            risk_score += 25
        
        # Amount only risky with other factors
        if amount > 10000 and (merchant_type == 'unknown' or location == 'unknown'):
            risk_score += 30
        elif amount > 5000 and merchant_type == 'unknown':
            risk_score += 20
        
        is_fraud = risk_score > 45
        confidence = min(95, risk_score + 20) if is_fraud else min(90, 80 - risk_score / 3)
        
        if is_fraud:
            reason = "🚨 This transaction has multiple suspicious factors. Our system recommends blocking it."
        else:
            reason = f"✅ This transaction appears normal based on merchant, location, and timing."
        
        return {
            'prediction': 'fraud' if is_fraud else 'safe',
            'confidence': round(confidence, 1),
            'reason': reason,
            'classifier_used': 'Rule-Based'
        }

ml_model = FraudDetectionML()