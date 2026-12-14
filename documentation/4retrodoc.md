[docs index](../README.md) > Documentation for Maintainting RetroDRY Packages

# Preparing workspace to run RetroDRY sample app from source code

## Create sample database

- Development has focused on PostgreSQL, so use that for quickest results.
- Refer to the server implementation guide for the create-table script for the RetroLock table.
- Then run the create table script below to add sample tables that are used by the sample server and client and integration tests.

## Create table scripts for sample database

```sql
--syntax for postgresql
--NOTE: It is unindexed because it is just for small, demo purposes

drop table SaleItemNote;
drop table SaleItem;
drop table Sale;
drop table ItemVariant;
drop table Item;
drop table Customer;
drop table EmployeeContact;
drop table Employee;
drop table SaleStatus;
drop table PhoneType;
drop table BigTable;

create table PhoneType (
PhoneTypeId smallserial primary key,
TypeOfPhone varchar(20)
);

create table SaleStatus (
StatusId smallserial primary key,
Name varchar(20),
Note varchar(4000)
);

create table Employee (
EmployeeId serial primary key,
FirstName varchar(50) not null,
LastName varchar(50) not null,
SupervisorId int references Employee,
HireDate date not null,
DateOfBirth date,
IsToxic boolean not null,
NeatDeskRating int not null
);

create table EmployeeContact (
ContactId serial primary key,
EmployeeId int not null references Employee,
Phone varchar(50),
PhoneType smallint references PhoneType
);

create table Customer (
CustomerId serial primary key,
Company varchar(200) not null,
SalesRepId int not null references Employee,
Notes varchar(4000),
CustomValues jsonb
);

create table Item (
ItemId serial primary key,
ItemCode varchar(20) not null,
Description varchar(200) not null,
Weight real,
Price numeric(6,2),
CustomValues jsonb
);

create table ItemVariant (
ItemVariantId serial primary key,
ItemId int not null references Item,
VariantCode varchar(20) not null,
Description varchar(200) not null,
CustomValues jsonb
);

create table Sale (
SaleId serial primary key,
CustomerId int not null references Customer,
SaleDate timestamp not null,
ShippedDate timestamp,
Status smallint not null references SaleStatus,
CustomValues jsonb
);

create table SaleItem (
SaleItemId serial primary key,
SaleId int not null references Sale,
ItemId int not null references Item,
ItemVariantId int references ItemVariant,
Quantity int not null,
ExtendedPrice numeric(6,2),
CustomValues jsonb
);

create table SaleItemNote (
SaleItemNoteId serial primary key,
SaleItemId int not null references SaleItem,
Note varchar(4000)
);

create table BigTable(
name varchar
);
create index BigTable_Name on BigTable(name);
```

## Server side setup

- Clone repository
- Steps in Visual Studio 2019 or later
  - Open solution RetroDRY.sln
  - Set startup project to SampleServer.
  - Create file SampleServer/appsettings_dev.json by copying the content of appsettings_sample.json and modifying it to suit your local database server.
  - Run server. This opens a window noting that it is listening on port 5001 (https)

## Client RetroDRY library setup

- Steps in command line to prepare client
  - Install Node (from node.js)
  - In terminal, go to RetroDRYClient folder.
  - Install typescript with npm install -g typescript
  - Install dependencies with this command: npm install
  - Possibly useful diagnostic commands
    - ensuring Typescript is installed: npm run tsc --version

## Viewing demo app

- To view the demo app, please go through the steps below up through "React component testing".

# Change - rebuild - test cycle

## Understanding the different client packages

RetroDRYClient is the non-visual pure code for handling data. It uses tsup as a build tool.

IntegrationTestClient is a non-framework web page that has direct file references into RetroDRYClient. It uses vite as a build tool.

RetryDRYReact is all the React components. It uses tsup as a build tool. RetroDRYClient and RetroDRYReact are the two packages that are distributed.

SampleClient is used to test and develop React components. It uses vite as a build tool. The setup of SampleClient, which is unusual, is the result of a lot of trial/error/hacks to get the packages to play together. In the end there are no file-references between packages (other than the integration test), so the SampleClient uses 'retrodryclient' as a NPM downloaded package, and owns the react components in src/retro. The component files get copied over to RetroDRYReact package for publishing, but you do the development within SampleClient. While developing in SampleClient, if you need to change the base (non-React) code in RetroDRYClient, you must change there, unit test, publish, and then consume the published package in SampleClient.

## Running unit tests

- Server side unit tests
  - These are handled through Visual Studio (see Test Explorer window).

- Client side unit tests
  - Unit tests are using mocha. Note we are using node's built in assert module: https://nodejs.org/api/assert.html
  - To run tests in the terminal, go to RetroDRYClient folder and then use this command: npm run utest
  - To debug tests in VS Code, ensure the launch settings are noticed by VS Code, then select "run unit tests" from the launch dropdown. This technique allows breakpoints to be set.
    - As a complication noted in launch.json, an evironment variable TS_NODE_PROJECT has to be set for this to work.

## Running integration tests - Don't skip this step!

- The reason to not skip this step is because the folder structure and options for running and debugging are a bit complex, and going through running integration tests helps clear all that up.
- Steps to launch integration tests:
  - Ensure the database server is running.
  - In Visual Studio, Run SampleServer in debug or non-debug mode. It should be listening on ports 5001, 5002, 5003 (simulating three servers)
  - Ensure terminal is in IntegrationTestClient folder.
  - Use this command to build & view using vite: npm run dev

- Now you should see a simple page served by localhost:8080 (or 127.0.0.1:8080). Things to do here:
  - Click "Run Samples" then view the browser console to confirm they are working. The sample code in sampleClient.ts is really a tiny integration test that shows the simplest working code.
  - Click "Run Quick Test Suite" then view the browser console to confirm they are working. Running either of the integration test suites completely cleans out the database then creates some records, which you can use in manual testing.
  - Click "Run Slow Test Suite" then view the browser console to confirm they are working. Note that the slow tests can be really slow when the server is running in debug mode; so try in non-debug if it fails.

- To debug integration tests:
  - If Chrome complains about an invalid localhost certificate, navigate to chrome://flags/ and set allow-insecure-localhost to true.
  - Use breakpoints in the browser developer tools window, not in VS Code!
  - If you make a server side change, you only need to refresh the browser page
  - If you make a change in the client library or client integration test code, the browser should update because of vite.

## React component testing

- Ensure the terminal is in SampleClient folder, then use commands:
  - Install dependencies including the local dependency on retrodry: npm i
  - Run react app and watch for changes: npm run dev
- Do not make changes in RetroDRYReact (for the reason, see distribution section below).

# Distribution

## Distribution of the server side C\# assembly

- Update the version number in RetroDRY.csproj.
- Change to Release mode (not debug).
- Right click RetroDRY project node and choose Pack.
- In terminal, go to bin subfolder where the .nupkg file was just written.
- Create nuget user and obtain API keys at nuget.org web site. Starting in 2026 you have to get a 30-day key.
- Issue this command, replacing API key and version with the correct values:
  - dotnet nuget push RetroDRY.1.0.0.nupkg -k YOURAPIKEYHERE -s https://api.nuget.org/v3/index.json

## Distribution of the client side retrodry non-visual library

- Update the version number in RetroDRYClient/package.json.
- In terminal, go to RetroDRYClient folder
- If needed: npm install
- Build for production using command: npm run build
- (first time) Create npm account using command: npm adduser
- Log into npm using command: npm login
- Publish using command: npm publish

## Distribution of the client React controls

Note that the RetroDRYReact folder only contains copies of the source code. The actual development of the react components
is done in the SampleClient folder. The copies are not in source control.

- Update the version number in RetroDRYReact/package.json.
- Also in RetroDRYReact/package.json, update the version number of RetroDRYClient in two places: dev dependencies and peer dependencies.
- In terminal, go to RetroDRYReact folder
- Build for publishing using these commands:
  - npm install
  - npm run prep1
  - npm run prep2
- If the prep2 command (which does the build) emits errors, you may have to fix those errors in the SampleClient folder, then run prep1 and prep2 again.
- Create npm account or login as above
- Publish using command: npm publish
