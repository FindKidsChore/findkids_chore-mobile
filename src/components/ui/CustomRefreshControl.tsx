import React from 'react';
import { RefreshControl, RefreshControlProps } from 'react-native';
import { Colors } from '../../constants/Colors';

export interface CustomRefreshControlProps extends RefreshControlProps {
  color?: string;
}

export function CustomRefreshControl({ 
  color = '#8CC63F', 
  ...props 
}: CustomRefreshControlProps) {
  return (
    <RefreshControl
      {...props}
      colors={[color]}
      tintColor={color}
    />
  );
}
