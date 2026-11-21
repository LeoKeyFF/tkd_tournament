import os
from pathlib import Path

import pandas as pd
import re
import database
from datetime import date

DATABASE_PATH = Path(os.environ["DATABASE_PATH"])
DATA_DIR = DATABASE_PATH.parent     

def set_tech_qual(tech_qual_str):
    if 'гып' in tech_qual_str or 'гуп' in tech_qual_str:
        return - int(re.sub(r"\D", "", tech_qual_str))
    elif 'дан' in tech_qual_str:
        return int(re.sub(r"\D", "", tech_qual_str))
    else:
        return -11

def read_cometitors():
    # with open("year.txt", "r", encoding="utf-8") as f:
    #     year = int(f.read())

    date = database.get_date()
    year = int(date[0][1])
    month = int(date[0][2])
    day = int(date[0][3])

    df = pd.read_excel(
        'uploads/competitors.xlsx',
        engine='openpyxl',
        dtype={
            'ФИО': str,
            'пол': str,
            'спорт квал': str,
            'техн квал': str,
            'весовая кат': str,
            'масоги': str,
            'туль': str,
            'сила': str,
            'спец техн': str,
            'ком сп': str,
            'ком тул': str,
            'ком сил': str,
            'ком спц': str,
            'традиц': str,
            'судейство': str,
            'регион': str,
            'фо': str,
            'ведомство': str,
            'клуб': str,
            'тренер': str,
            'год рождения': str,
            'месяц рождения': str,
            'день рождения': str,
        },
        # parse_dates=['дата рожд']
    )

    for index, row in df.iterrows():
        name = row['ФИО']
        gender = 'm' if 'м' in row['пол'].lower() else 'w'
        # birth_date = row['дата рожд'].strftime('%Y-%m-%d')
        year_birth = int(row['год рождения'])
        month_bitrth = int(row['месяц рождения'])
        day_birth = int(row['день рождения'])
        qualification = row['спорт квал']
        belt =  set_tech_qual(row['техн квал']) 
        weight = row['весовая кат']
        weight = float(str(weight).replace(",", "."))

        age = count_age(
            year, month, day, 
            year_birth, month_bitrth ,day_birth
        )
        
        sparring = database.get_category_id(
            age,
            weight, belt, gender, 'матсоги'
        ) if '+' in row['масоги'] else 0
        
        tuly =  database.get_category_id(
            age, weight, belt, gender, 'тыль'
            ) if '+' in row['туль'] else 0
        
        power =  database.get_category_id(
            age, weight, belt, gender, 'вирек'
        ) if '+' in row['сила'] else 0

        special_technic = -1 if '+' in row['спец техн'] else 0
        team_sparring = -1 if '+' in row['ком сп'] else 0
        team_tuly = -1 if '+' in row['ком тул'] else 0
        team_power = -1 if '+' in row['ком сил'] else 0
        team_special_technic = -1 if '+' in row['ком спц'] else 0
        traditional = -1 if '+' in row['традиц'] else 0
        is_judge = -1 if '+' in row['судейство'] else 0
        region = row['регион']
        federal_district = row['фо']
        security = row['ведомство']
        club = row['клуб']
        coach = row['тренер']
        database.add_competitor(
            name, gender, str(year_birth) + "/" + str(month_bitrth) + "/" + str(day_birth), qualification, 
            belt, weight, sparring, tuly, power, special_technic, 
            team_sparring, team_tuly, team_power, team_special_technic,
            traditional, is_judge, region, federal_district, security, club, coach
        )

    database.delete_unused_categories()
    database.split_on_four()

def read_categories():
    print(DATA_DIR)
    datatype = {
        'name': str,
        'gender': str,
        'belt_from': str,
        'belt_to': str,
        'weight_from': float,
        'weight_to': float,
        'age_from': int,
        'age_to': int,
        'type': str,
        'split': str
    }
    df_m = pd.read_excel(
        DATA_DIR/'tuly_categories.xlsx',
        engine='openpyxl',
        dtype=datatype
    )
    df_t = pd.read_excel(
        DATA_DIR/'matsogi_categories.xlsx',
        engine='openpyxl',
        dtype=datatype
    )
    df_v = pd.read_excel(
        DATA_DIR/'virek_categories.xlsx',
        engine='openpyxl',
        dtype=datatype
    )
    df_k = pd.read_excel(
        DATA_DIR/'kekpa_categories.xlsx',
        engine='openpyxl',
        dtype=datatype
    )
    print(df_v)
    df = pd.concat([df_m, df_t, df_v, df_k], ignore_index=True)
    print(df)
    for index, row in df.iterrows():
        name = row['name']
        gender = 'w' if 'female' in row['gender'] else 'm'
        belt_from =  set_tech_qual(row['belt_from']) 
        belt_to =  set_tech_qual(row['belt_to']) 
        weight_from = row['weight_from']
        weight_to = row['weight_to']
        age_from = row['age_from']
        age_to = row['age_to']
        type = row['type']
        split = 0 if "-" in row['split'] else 1

        print('st adding')
        database.add_category(
            name, gender, belt_from, belt_to,
            weight_from, weight_to, age_from, age_to, type, split
        )

def read_judges(file):
    datatype = {
        'login': str,
        'password': str
    }
    df = pd.read_excel(
        file,
        engine='openpyxl',
        dtype=datatype
    )
    for index, row in df.iterrows():
        login = row['login']
        password = row['password']

        database.add_judge(login, password, 0, "judge")

def count_age(year, month, day, birth_year, birth_month, bith_day):
    if (birth_month, bith_day) <= (month, day):
        return year - birth_year
    else:
        return year - birth_year - 1