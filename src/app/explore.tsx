import { StyleSheet, Text, View } from 'react-native'
import React from 'react'

const explore = () => {
  return (
    <View style={styles.container}>
      
      <Text style={styles.text1}>Foodie Express</Text>
    </View>
  )
}

export default explore

const styles = StyleSheet.create({
  container:{flex:1,
    backgroundColor:"#F6F5FA"
  },
  text1:{ marginTop:30,
    fontWeight:"bold",
    
  },
})