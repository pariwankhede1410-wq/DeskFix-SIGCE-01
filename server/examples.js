import { newTicket } from './ticket.js'

export function examples() {
  const rows = [
    ['Mouse scroll wheel stuck','Library · Desk 4','Low','Resolved','Hardware','Mira'],
    ['Projector shows no signal','Seminar hall','High','In progress','Projector','Kabir'],
    ['Printer paper jam','Faculty room','Medium','Open','Printing','Aarav'],
    ['Wi-Fi keeps disconnecting','Lab 3 · PC 12','High','Open','Wi-Fi & network','Riya']
  ]
  return rows.map(([title,location,priority,status,category,reporter],i)=>{
    const createdAt=new Date(Date.now()-(rows.length-i)*3600000)
    const ticket=newTicket({title, location, priority, category, reporter, notes:[]},createdAt)
    if(status!=='Open'){
      ticket.status=status
      ticket.history.push({status,at:new Date(createdAt.getTime()+1800000)})
    }
    return ticket
  })
}
