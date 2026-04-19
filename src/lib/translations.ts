
export type Language = 'ru' | 'en';

export const translations = {
  ru: {
    appName: 'PULSE',
    analyzing: 'Создаем ваш план...',
    analyzingSub: 'Подбираем оптимальный режим тренировок и питания именно для вас',
    error: 'Ошибка системы',
    retry: 'Попробовать снова',
    nav: {
      plan: 'План',
      journal: 'Журнал',
      recipes: 'Рецепты',
      stats: 'Статистика'
    },
    onboarding: {
      welcome: 'Добро пожаловать в PULSE',
      subtitle: 'Ваш путь к хорошей форме начинается здесь',
      consent: 'Я даю согласие на обработку данных для создания плана и улучшения сервиса. Данные не передаются третьим лицам.',
      start: 'Начать настройку',
      next: 'Далее',
      back: 'Назад',
      finish: 'Создать план',
      steps: {
        basics: 'Профиль',
        body: 'Параметры',
        lifestyle: 'Привычки',
        goals: 'Цели',
        preferences: 'Кухня'
      },
      fields: {
        name: 'Как вас зовут?',
        namePlaceholder: 'Введите имя',
        age: 'Ваш возраст',
        gender: 'Ваш пол',
        genderOptions: {
          male: 'Мужской',
          female: 'Женский',
          other: 'Другой'
        },
        weight: 'Вес (кг)',
        height: 'Рост (см)',
        physicalStats: 'Как бы вы описали свою форму сейчас?',
        physicalStatsPlaceholder: 'Например: мало движения, хочу больше сил...',
        targetStats: 'К какому результату стремимся?',
        targetStatsPlaceholder: 'Например: хочу чувствовать себя бодрее',
        medical: 'Есть ли важные ограничения по здоровью?',
        activity: 'Ваша повседневная активность',
        activityLevels: {
          sedentary: 'Малоподвижный (офис)',
          light: 'Легкий (прогулки, 1-2 занятия)',
          moderate: 'Средний (3-4 занятия в неделю)',
          active: 'Активный (занятия почти каждый день)',
          very_active: 'Интенсивный (спорт / тяжелый труд)'
        },
        fitnessGoals: 'Выберите направление',
        fitnessGoalsOptions: {
          weight_loss: 'Бодрость и форма',
          muscle_gain: 'Тонус и сила',
          endurance: 'Выносливость',
          health: 'Хорошее самочувствие'
        },
        likes: 'Любимые продукты',
        dislikes: 'Не любите',
        allergies: 'Аллергии?',
        trainingFrequency: 'Сколько дней в неделю готовы тренироваться?',
        trainingFrequencyPlaceholder: 'Выберите от 1 до 7'
      }
    },
    dashboard: {
      phase: 'Этап: Первые шаги',
      ready: 'Ваш план готов',
      strategy: 'Стратегия для',
      log: 'Записать',
      logged: 'Выполнено',
      stats_title: 'Статистика Активности',
      view_calendar: 'Календарь',
      history_month: 'История за месяц',
      week: 'Неделя',
      total: 'Всего',
      log_removed: 'Запись удалена',
      welcome: 'Добро пожаловать в Pulse',
      loginDesc: 'Защитите свой прогресс и синхронизируйте его с нашим облаком точности.',
      phone: 'Номер телефона',
      code: 'Код подтверждения',
      sendCode: 'Отправить код',
      verifyCode: 'Подтвердить код',
      back: 'Назад',
      stats: {
        calories: 'Калории',
        protein: 'Белки',
        week: 'Неделя',
        month: 'Месяц',
        daily_average: 'Среднее за день'
      },
      tabs: {
        training: 'Тренировки',
        nutrition: 'Питание'
      },
      training: {
        load: 'Ваша нагрузка',
        day: 'День',
        sets: 'подхода',
        reps: 'повт.',
        rest: 'Отдых',
        technique: 'Техника'
      },
      nutrition: {
        strategy: 'Стратегия питания',
        energy: 'Калории',
        protein: 'Белки',
        meals: {
          breakfast: 'Завтрак',
          lunch: 'Обед',
          dinner: 'Ужин',
          snack: 'Перекус'
        },
        ingredients: 'Ингредиенты',
        instructions: 'Как готовить'
      },
      journal: {
        title: 'Ваш дневник',
        add: 'Добавить запись',
        history: 'История за сегодня',
        food: 'Питание',
        workout: 'Тренировка',
        noLogs: 'Записей за сегодня нет',
        form: {
          foodName: 'Название продукта',
          amount: 'Кол-во (например, 200г)',
          calories: 'Калории',
          workoutType: 'Тип тренировки (например, Бег)',
          duration: 'Время (например, 30 мин)',
          intensity: 'Нагрузка',
          intensityLevels: {
            low: 'Низкая',
            moderate: 'Средняя',
            high: 'Высокая'
          },
          cancel: 'Отмена',
          confirm: 'Записать'
        }
      },
      recipes: {
        title: 'Полезные рецепты',
        search: 'Поиск блюд или ингредиентов...',
        categories: {
          all: 'Все',
          breakfast: 'Завтрак',
          lunch: 'Обед',
          dinner: 'Ужин',
          snack: 'Перекус'
        },
        macros: {
          p: 'Б',
          f: 'Ж',
          c: 'У',
          k: 'К'
        },
        instructions: 'Порядок приготовления'
      },
      overview: {
        title: 'Ваши успехи',
        achievements: 'Ваши достижения',
        achievementList: {
          warmup: { title: 'Первые шаги', desc: 'Создайте свой первый план здоровья' },
          foodie: { title: 'Гурман', desc: 'Запишите 5 приемов пищи' },
          athlete: { title: 'Спортсмен', desc: 'Выполните тренировку' }
        },
        snapshot: 'Данные вашего тела',
        fields: {
          goal: 'Ваша цель',
          load: 'Нагрузка',
          mass: 'Вес / Рост',
          age: 'Возраст'
        },
        goals: {
          weight_loss: 'Сбросить вес',
          muscle_gain: 'Набрать массу',
          endurance: 'Стать выносливее',
          health: 'Укрепить здоровье'
        },
        activity: {
          sedentary: 'Сидячий',
          light: 'Легкая',
          moderate: 'Средняя',
          active: 'Высокая',
          very_active: 'Спорт'
        }
      }
    }
  },
  en: {
    appName: 'PULSE AI',
    analyzing: 'Preparing your plan...',
    analyzingSub: 'AI is creating your personalized health strategy',
    error: 'System Error',
    retry: 'Try Again',
    nav: {
      plan: 'Plan',
      journal: 'Journal',
      recipes: 'Recipes',
      stats: 'Stats'
    },
    onboarding: {
      welcome: 'Welcome to PULSE',
      subtitle: 'Your journey to shape starts here',
      consent: 'I consent to the processing of my data to generate a plan and improve the service.',
      start: 'Get Started',
      next: 'Next',
      back: 'Back',
      finish: 'Create Plan',
      steps: {
        basics: 'Profile',
        body: 'Body',
        lifestyle: 'Lifestyle',
        goals: 'Goals',
        preferences: 'Kitchen'
      },
      fields: {
        name: 'What is your name?',
        namePlaceholder: 'Enter name',
        age: 'Your age',
        gender: 'Your gender',
        genderOptions: {
          male: 'Male',
          female: 'Female',
          other: 'Other'
        },
        weight: 'Your weight (kg)',
        height: 'Your height (cm)',
        physicalStats: 'Describe your current physical shape',
        physicalStatsPlaceholder: 'E.g.: overweight, low muscle mass, get tired quickly...',
        targetStats: 'What result do you want to achieve?',
        targetStatsPlaceholder: 'E.g.: I want to lose 5kg and tone my stomach',
        medical: 'Do you have any medical restrictions?',
        activity: 'Your daily activity',
        activityLevels: {
          sedentary: 'Sedentary (mostly sitting)',
          light: 'Lightly active (walks, 1-2 workouts)',
          moderate: 'Moderately active (3-4 workouts per week)',
          active: 'Highly active (workouts almost every day)',
          very_active: 'Professional sport / heavy labor'
        },
        fitnessGoals: 'Select your goals',
        fitnessGoalsOptions: {
          weight_loss: 'Lose weight',
          muscle_gain: 'Gain muscle',
          endurance: 'Build endurance',
          health: 'Improve health'
        },
        likes: 'Preferred foods',
        dislikes: 'Foods you dislike',
        allergies: 'Any allergies?',
        trainingFrequency: 'How many days a week are you ready to train?',
        trainingFrequencyPlaceholder: 'Select from 1 to 7'
      }
    },
    dashboard: {
      phase: 'Phase: First Steps',
      ready: 'Your Plan is Ready',
      strategy: 'Strategy for',
      log: 'Log',
      logged: 'Logged',
      stats_title: 'Activity Statistics',
      view_calendar: 'Calendar',
      history_month: 'Monthly History',
      week: 'Week',
      total: 'Total',
      log_removed: 'Log removed',
      welcome: 'Welcome to Pulse',
      loginDesc: 'Secure your progress and sync with our precision cloud.',
      phone: 'Phone Number',
      code: 'Verification Code',
      sendCode: 'Send SMS Code',
      verifyCode: 'Verify Code',
      back: 'Back',
      stats: {
        calories: 'Calories',
        protein: 'Protein',
        week: 'Week',
        month: 'Month',
        daily_average: 'Daily Average'
      },
      tabs: {
        training: 'Training',
        nutrition: 'Nutrition'
      },
      training: {
        load: 'Your Load',
        day: 'Day',
        sets: 'sets',
        reps: 'reps',
        rest: 'Rest',
        technique: 'Technique'
      },
      nutrition: {
        strategy: 'Nutrition Strategy',
        energy: 'Calories',
        protein: 'Protein',
        meals: {
          breakfast: 'Breakfast',
          lunch: 'Lunch',
          dinner: 'Dinner',
          snack: 'Snack'
        },
        ingredients: 'Ingredients',
        instructions: 'Cooking steps'
      },
      journal: {
        title: 'Your Journal',
        add: 'Add Entry',
        history: 'Today\'s History',
        food: 'Nutrition',
        workout: 'Training',
        noLogs: 'No logs for today yet',
        form: {
          foodName: 'Food name',
          amount: 'Amount (e.g., 200g)',
          calories: 'Calories',
          workoutType: 'Workout type (e.g., Running)',
          duration: 'Time (e.g., 30 mins)',
          intensity: 'Intensity',
          intensityLevels: {
            low: 'Low',
            moderate: 'Moderate',
            high: 'High'
          },
          cancel: 'Cancel',
          confirm: 'Save'
        }
      },
      recipes: {
        title: 'Healthy Recipes',
        search: 'Search dishes or ingredients...',
        categories: {
          all: 'All',
          breakfast: 'Breakfast',
          lunch: 'Lunch',
          dinner: 'Dinner',
          snack: 'Snack'
        },
        macros: {
          p: 'P',
          f: 'F',
          c: 'C',
          k: 'K'
        },
        instructions: 'Cooking synthesis'
      },
      overview: {
        title: 'Your Progress',
        achievements: 'System Achievements',
        achievementList: {
          warmup: { title: 'First Steps', desc: 'Create your first health plan' },
          foodie: { title: 'Foodie', desc: 'Log 5 meals' },
          athlete: { title: 'Athlete', desc: 'Complete a workout' }
        },
        snapshot: 'Biometric Snapshot',
        fields: {
          goal: 'Objective',
          load: 'Load',
          mass: 'Weight / Height',
          age: 'Age'
        },
        goals: {
          weight_loss: 'Lose weight',
          muscle_gain: 'Gain muscle',
          endurance: 'Build endurance',
          health: 'Improve health'
        },
        activity: {
          sedentary: 'Sedentary',
          light: 'Light',
          moderate: 'Moderate',
          active: 'Active',
          very_active: 'Pro'
        }
      }
    }
  }
};
