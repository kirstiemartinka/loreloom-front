export const Colors = {
  primary: '#f2a900',
  secondary: '#ad6800',
  accentOne: '#a33f20',
  accentTwo: '#01291a',
  accentThree: '#070f30',
  notification: '#49adff',
  error: '#ff0033',
  success: '#4caf50',
  text: '#ffffff',
  screenBackground: '#000000',
}

export const Fonts = {
  small: 8,
  regular: 12,
  medium: 16,
  large: 24,
}

export const Spacing = {
  small: 8,
  medium: 16,
  large: 24,
}

export const Validation = {
  errorText: {
    color: '#ff0033',
    fontSize: 12,
    marginBottom: 10,
  },
  successText: {
    color: '#4caf50',
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center',
  },
}

// Shared list styles — use with FlatList screens:
export const ListStyles = {
  flatList: {
    alignSelf: 'stretch',
  },
  listContainer: {
    width: '100%',
    paddingBottom: 20,
  },
}

// Shared card pressed state — use inside style functions:
export const CardStyles = {
  cardPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
}

export const Input = {
  input: {
    height: 50,
    borderRadius: 8,
    marginBottom: 10,
    width: '80%',
    paddingHorizontal: 10,
    color: '#ffffff',
    backgroundColor: '#070f30',
    fontSize: 12,
  },
}

export const Label = {
  label: {
    marginBottom: 10,
    fontWeight: 'bold',
    width: '80%',
    fontSize: 16,
    color: '#ffffff',
    paddingLeft: 5,
  },
}