export const calculateSchedule = (lastScheduledSample) => {
    // Business hours configuration
    const businessHours = [7, 8, 9, 10, 11, 13, 14, 15, 16]; // 7AM to 4PM (skip 12)
    const maxSamplesPerHour = 125;
    const maxHoursPerDay = 8;
  
    // Get current date/time or use last scheduled sample's date
    let scheduleDate = lastScheduledSample 
      ? new Date(lastScheduledSample.scheduledAt) 
      : new Date();
  
    // Adjust to next business day if needed
    const adjustToNextBusinessDay = (date) => {
      let newDate = new Date(date);
      newDate.setDate(newDate.getDate() + 1);
      
      // Skip weekends
      while (newDate.getDay() === 0 || newDate.getDay() === 6) {
        newDate.setDate(newDate.getDate() + 1);
      }
      
      // Reset to first business hour of the day
      newDate.setHours(businessHours[0], 0, 0, 0);
      return newDate;
    };
  
    // Calculate next available slot
    const calculateNextSlot = () => {
      // Get current hour index
      const currentHour = scheduleDate.getHours();
      let hourIndex = businessHours.indexOf(currentHour);
  
      // If current hour not in business hours or no last sample, start from first hour
      if (hourIndex === -1 || !lastScheduledSample) {
        hourIndex = 0;
        scheduleDate.setHours(businessHours[hourIndex], 0, 0, 0);
        return scheduleDate;
      }
  
      // Check if current hour has capacity
      const samplesInCurrentHour = lastScheduledSample?.hourCount || 0;
      if (samplesInCurrentHour < maxSamplesPerHour - 1) {
        // Same hour, increment count
        return scheduleDate;
      }
  
      // Move to next hour
      hourIndex++;
      
      if (hourIndex < businessHours.length) {
        // Next hour in same day
        scheduleDate.setHours(businessHours[hourIndex], 0, 0, 0);
        return scheduleDate;
      } else {
        // Move to next business day
        return adjustToNextBusinessDay(scheduleDate);
      }
    };
  
    return calculateNextSlot();
  };