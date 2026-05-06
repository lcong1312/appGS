import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');

const DatePickerModal = (props) => {
  const { visible, onClose, onConfirm, initialDate = new Date() } = props;
  
  const [currentDate, setCurrentDate] = useState(new Date(initialDate));
  const [selectedDate, setSelectedDate] = useState(new Date(initialDate));
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  useEffect(() => {
    if (visible) {
      setCurrentDate(new Date(initialDate));
      setSelectedDate(new Date(initialDate));
      setShowYearPicker(false);
      setShowMonthPicker(false);
    }
  }, [visible, initialDate]);

  const monthNames = [
    'tháng 1', 'tháng 2', 'tháng 3', 'tháng 4', 'tháng 5', 'tháng 6',
    'tháng 7', 'tháng 8', 'tháng 9', 'tháng 10', 'tháng 11', 'tháng 12'
  ];

  const weekDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek };
  };

  const isSameDay = (date1, date2) => {
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  };

  const goToPreviousMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const goToNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  const handleDayPress = (day) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(newDate);
  };

  const handleConfirm = () => {
    onConfirm(selectedDate);
    onClose();
  };

  const handleYearSelect = (year) => {
    const newDate = new Date(currentDate);
    newDate.setFullYear(year);
    setCurrentDate(newDate);
    setShowYearPicker(false);
  };

  const handleMonthSelect = (month) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(month);
    setCurrentDate(newDate);
    setShowMonthPicker(false);
  };

  const renderYearPicker = () => {
    const currentYear = currentDate.getFullYear();
    const years = [];
    for (let i = currentYear - 50; i <= currentYear + 50; i++) {
      years.push(i);
    }
    
    return (
      <View style={styles.pickerContainer}>
        <View style={styles.pickerHeader}>
          <TouchableOpacity onPress={() => setShowYearPicker(false)}>
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.pickerTitle}>Chọn năm</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.pickerList}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {years.map((year) => (
              <TouchableOpacity
                key={year}
                style={[
                  styles.pickerItem,
                  year === currentYear && styles.pickerItemActive
                ]}
                onPress={() => handleYearSelect(year)}
              >
                <Text style={[
                  styles.pickerItemText,
                  year === currentYear && styles.pickerItemTextActive
                ]}>
                  {year}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    );
  };

  const renderMonthPicker = () => {
    const currentMonth = currentDate.getMonth();
    
    return (
      <View style={styles.pickerContainer}>
        <View style={styles.pickerHeader}>
          <TouchableOpacity onPress={() => setShowMonthPicker(false)}>
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.pickerTitle}>Chọn tháng</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.pickerList}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {monthNames.map((month, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.pickerItem,
                  index === currentMonth && styles.pickerItemActive
                ]}
                onPress={() => handleMonthSelect(index)}
              >
                <Text style={[
                  styles.pickerItemText,
                  index === currentMonth && styles.pickerItemTextActive
                ]}>
                  {month}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    );
  };

  const renderCalendar = () => {
    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
    const days = [];
    
    // Empty cells before first day of month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(
        <View key={`empty-${i}`} style={styles.dayCell}>
          <Text style={styles.emptyDay}></Text>
        </View>
      );
    }
    
    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
      const isSelected = isSameDay(
        selectedDate,
        new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
      );
      
      days.push(
        <TouchableOpacity
          key={`day-${day}`}
          style={styles.dayCell}
          onPress={() => handleDayPress(day)}
        >
          <View style={[styles.dayButton, isSelected && styles.selectedDay]}>
            <Text style={[styles.dayText, isSelected && styles.selectedDayText]}>
              {day}
            </Text>
          </View>
        </TouchableOpacity>
      );
    }
    
    return days;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={styles.container}>
              {showYearPicker ? renderYearPicker() : showMonthPicker ? renderMonthPicker() : (
            <>
              <View style={styles.yearHeader}>
                <Text style={styles.yearText}>{currentDate.getFullYear()}</Text>
              </View>

              <View style={styles.monthHeader}>
                <TouchableOpacity onPress={goToPreviousMonth} style={styles.navButton}>
                  <Icon name="chevron-back" size={20} color="#333" />
                </TouchableOpacity>
                
                <View>
                  <Text style={styles.monthText}>
                    Th {currentDate.getMonth() + 1}, {selectedDate.getDate()} {monthNames[currentDate.getMonth()]}
                  </Text>
                </View>
                
                <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
                  <Icon name="chevron-forward" size={20} color="#333" />
                </TouchableOpacity>
              </View>

              <View style={styles.weekDaysContainer}>
                {weekDays.map((day, index) => (
                  <View key={index} style={styles.weekDayCell}>
                    <Text style={styles.weekDayText}>{day}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.calendarGrid}>
                {renderCalendar()}
              </View>

              <View style={styles.footer}>
                <TouchableOpacity 
                  style={styles.footerButton} 
                  onPress={onClose}
                >
                  <Text style={styles.cancelText}>HỦY</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.footerButton} 
                  onPress={handleConfirm}
                >
                  <Text style={styles.confirmText}>OK</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 8,
    width: width * 0.85,
    maxWidth: 320,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  yearHeader: {
    backgroundColor: '#00897B',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  yearText: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.8,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  navButton: {
    padding: 4,
  },
  monthText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  weekDaysContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekDayText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayButton: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  selectedDay: {
    backgroundColor: '#00897B',
  },
  dayText: {
    fontSize: 14,
    color: '#333',
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyDay: {
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  footerButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginLeft: 8,
  },
  cancelText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  confirmText: {
    fontSize: 14,
    color: '#00897B',
    fontWeight: '600',
  },
  pickerContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#00897B',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  pickerTitle: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
  },
  pickerList: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  pickerItem: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginVertical: 4,
    backgroundColor: '#f5f5f5',
  },
  pickerItemActive: {
    backgroundColor: '#00897B',
  },
  pickerItemText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  pickerItemTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default DatePickerModal;
