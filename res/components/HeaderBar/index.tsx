import React, { memo, useCallback, useState } from 'react';
import { TouchableOpacity, Text, TextInput, Animated, Image, View } from 'react-native';
import styles from './HeaderBar.style';
import NavigationService from '../../services/NavigationService';
import Colors from '../../themes/Colors';
import Icon from 'react-native-vector-icons/SimpleLineIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { StatusBar } from 'react-native';

type searchDataType = null | {
    showSearchInput: boolean,
    textData: string
}
type optionalProps = {
    style: any,
    title: String,
    onPressBack: any,
    renderLeft: any,
    renderRight: any,
    hiddenLeft: boolean,
    searchData: searchDataType,
    onToggleSearch: any,
    onChangeTextSearch: any,
    backButtonColor?: string,
}

const defaultProps: optionalProps = {
    style: null,
    title: '',
    onPressBack: () => NavigationService.back(),
    renderLeft: null,
    renderRight: null,
    hiddenLeft: false,
    searchData: null,
    onToggleSearch: null,
    onChangeTextSearch: null,
    backButtonColor: '#059669'
};

const HeaderBar = (props: optionalProps) => {
    const { style, title, renderLeft, renderRight, onPressBack, hiddenLeft, searchData, onToggleSearch, onChangeTextSearch,backButtonColor } = props


    const _renderLeft = () => {
        if (hiddenLeft) return <View style={styles.wrapIconNotify} />
        if (renderLeft) return renderLeft

        if (searchData && searchData.showSearchInput === false)
            return (<TouchableOpacity onPress={onToggleSearch} style={{ flexDirection: 'row', }}>
                <Ionicons name="ios-search" size={27} color={Colors.white} />
            </TouchableOpacity>)
        if (searchData && searchData.showSearchInput === true)
            return (<TouchableOpacity onPress={() => onChangeTextSearch('')} style={{ flexDirection: 'row', }}>
                <Ionicons name="close-outline" size={27} color={Colors.white} />
            </TouchableOpacity>)

        return (
            <TouchableOpacity onPress={() => onPressBack()}>
                <Icon name="arrow-left" size={20} color={backButtonColor} />
            </TouchableOpacity>
        )
    }
    const _renderRight = () => {
        if (renderRight) return renderRight
        return <View style={styles.wrapIconNotify} />
    }
    const _renderCenter = () => {
        if (searchData && searchData.showSearchInput)
            return (<TextInput onChangeText={onChangeTextSearch}
                style={styles.textSearchInput}
                value={searchData.textData}
                placeholder='Tìm kiếm... (nhập vào từ 3 ký tự trở lên)'
                placeholderTextColor={Colors.white} />)

        return (<Text style={styles.title}>{title}</Text>)
    }
    return (
        <View style={[styles.container, style,]}>
            <StatusBar
            backgroundColor={Colors.backgroundColor}
                barStyle="dark-content" 
                translucent={true}
            />
            {_renderLeft()}
            {_renderCenter()}
            {_renderRight()}
        </View>
    )
}
HeaderBar.defaultProps = defaultProps;
export default memo(HeaderBar);