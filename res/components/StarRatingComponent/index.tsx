import React, { memo, useEffect, useState, useRef } from 'react';
import {
    View, Image, ImageSourcePropType, Text, Alert, FlatList, TouchableOpacity, ViewStyle,
    TouchableWithoutFeedback, Animated
} from 'react-native';
import styles from './StarRatingComponent.style';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../../themes';

type optionalProps = {
    onItemPress: (option: number | null) => void,
    title: string | undefined,
    styleContainer: ViewStyle,
    styleTitle: Object,
    starRatingOptions: number[],
    starSize: number,
    defaultRating: number | null,
    readOnly: boolean,
}

const defaultProps: optionalProps = {
    onItemPress: () => { },
    title: undefined,
    styleContainer: {},
    styleTitle: {},
    starRatingOptions: [1, 2, 3, 4, 5],
    starSize: 32,
    defaultRating: null,
    readOnly: false,
};

const StarRatingComponent = (props: optionalProps) => {
    const {
        onItemPress,
        title,
        styleContainer,
        styleTitle,
        starRatingOptions,
        starSize,
        defaultRating,
        readOnly,
    } = props;


    const [starRating, setStarRating] = useState(defaultRating);
    const animatedButtonScale = new Animated.Value(1);

    const handleRatingPress = (option: number | null) => {
        if (!readOnly) {
            if (option === starRating || option == null) {
                setStarRating(null)
                onItemPress(null);
            } else {
                setStarRating(option);
                onItemPress(option);
            }
        }
    }

    const handlePressIn = () => {
        Animated.spring(animatedButtonScale, {
            toValue: 1.5,
            useNativeDriver: true,
            speed: 50,
            bounciness: 4,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(animatedButtonScale, {
            toValue: 1,
            useNativeDriver: true,
            speed: 50,
            bounciness: 4,
        }).start();
    };

    const animatedScaleStyle = {
        transform: [{ scale: animatedButtonScale }],
    };

    return (
        <View style={styles.starRatingLine}>
            {title && (<Text style={styles.starRatingTittle}>{`${title}`}</Text>)}
            <View style={styles.starRatingContext}>
                <View style={styles.stars}>
                    {starRatingOptions.map((option) => (
                        <TouchableWithoutFeedback
                            onPress={() => handleRatingPress(option)}
                            onPressIn={handlePressIn}
                            onPressOut={handlePressOut}
                            key={option}>
                            <Animated.View style={animatedScaleStyle}>
                                <Icon name={starRating >= option ? 'star' : 'star-outline'}
                                    size={starSize}
                                    style={starRating >= option ? styles.starSelected : styles.starUnselected} />
                            </Animated.View>
                        </TouchableWithoutFeedback>
                    ))}
                </View>
            </View>
        </View>
    )
}

StarRatingComponent.defaultProps = defaultProps;
export default memo(StarRatingComponent);