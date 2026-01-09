const accessToken = 'eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.eyJlYiI6IlppTjZtQjNBMU1QUkhZWmdOMXpBIiwianRpIjoiYWNjdG9rXzAwMDBCMjZjWEZ6cUEwNTNhcUZIREYiLCJ0eXAiOiJhdCIsInYiOiI2In0.8hYGrUdU7g3JruTUkQllrzGka46hIVjtWE_p5xzramlzYDxfmMZs2Slg9G3vxh5Oux-B30cw0cFOgHBuGQtZLA'
const baseUrl = 'https://api.monzo.com/'

export async function getAccountId() {
  const endpoint = baseUrl + 'accounts'  
  const response = await fetch(endpoint, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  })
  const body = await response.json()
  return body.accounts[0].id
}

export async function getTransactions(accountId: number) {
  const endpoint = baseUrl + `transactions?account_id=${accountId}`
  const response = await fetch(endpoint, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  })
  const body1 = await response.json()
  return body1.transactions;
}






  // console.log(body);
  
  // const endpoint1 = `https://api.monzo.com/pots?current_account_id=${id}`
  // const response1 = await fetch(endpoint1, {
  //   headers: {
  //     'Authorization': `Bearer ${accessToken}`
  //   }
  // })

  // const body1 = await response1.json()

  // const potBalance = body1.pots[0].balance




//   const endpoint1 = `https://api.monzo.com/transactions?account_id=${id}`
//   const response1 = await fetch(endpoint1, {
//     headers: {
//       'Authorization': `Bearer ${accessToken}`
//     }
//   })

//   const body1 = await response1.json()

//   const transactions = body1.transactions;
// }