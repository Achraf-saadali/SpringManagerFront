
class Personne {

  constructor(userEmail , userPassword )
  {
    this.userEmail = userEmail ; 
    this.userPassword = userPassword ;
    this.userRole = 'UNKNOWN';
    if (this.constructor === Personne) throw Error (`Can't instantiate abstract class Personne`);

  }

  

}



export class Admin extends Personne {

  constructor(userEmail , userPassword)
  {
    super(userEmail,userPassword);
    this.userRole = 'ADMIN';
  }
}

export class Client extends Personne {

  constructor(userEmail , userPassword ,clientCode)
  {
    super(userEmail,userPassword);
    this.userRole = 'CLIENT';
    this.clientCode =clientCode ;
  }


}
export class Comptable extends Personne {

  constructor(userEmail , userPassword,comptableCode)
  {
    super(userEmail,userPassword);
    this.userRole = 'COMPTABLE';
    this.comptableCode = comptableCode ;
  }

}